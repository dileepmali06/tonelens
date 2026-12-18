import logging
import os
import time
from contextlib import asynccontextmanager
from typing import Literal

import numpy as np
import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from transformers import AutoModelForSequenceClassification, AutoTokenizer

from aspects import analyze_clauses, is_mixed
from langid import code_mixing_index, language_switches, load_langid, tag_languages
from lexicon import NEGATORS, lexicon_score
from preprocess import clean_text

MODEL_ID = os.environ.get("MODEL_ID", "dileepmali06/tonelens-muril-hinglish-sentiment-v2")
ALLOWED_ORIGINS = [
    origin.strip() for origin in os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if origin.strip()
]
LABELS = ["negative", "neutral", "positive"]
MAX_TOKENS = 128
MAX_TEXT_CHARS = 1000
MAX_BATCH_TEXTS = 200
MAX_WORDS_EXPLAINED = 20
FILLERS = frozenset(
    """hai hain ho tha thi the ka ki ke ko se mein me main aur bhi hi to toh ye yeh wo woh ek is
    a an and are am was were of in it this that i my for on at be""".split()
)
BATCH_SIZE = 32
LOW_CONFIDENCE = 0.50

Sentiment = Literal["negative", "neutral", "positive"]

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("tonelens")
state: dict = {}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    started = time.perf_counter()
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_ID, dtype=torch.float32).eval()
    names = [str(model.config.id2label[i]).lower() for i in range(len(model.config.id2label))]
    if names != LABELS:
        log.warning("Model labels %s differ from %s; assuming the order %s", names, LABELS, LABELS)
    state.update(tokenizer=tokenizer, model=model, labels=LABELS, langid=load_langid())
    predict_proba(["warm up karo yaar", "pehli request tez honi chahiye"])
    log.info("Model %s loaded and warmed up in %.1f s", MODEL_ID, time.perf_counter() - started)
    try:
        yield
    finally:
        state.clear()


app = FastAPI(title="ToneLens API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_TEXT_CHARS)
    explain: bool = True


class WordScore(BaseModel):
    word: str
    score: float


class WordLanguage(BaseModel):
    word: str
    lang: Literal["hi", "en", "other"]


class Cue(BaseModel):
    word: str
    effect: Literal["positive", "negative"]


class ClauseSentiment(BaseModel):
    text: str
    aspect: str
    label: Sentiment
    score: float
    model_polarity: float
    cues: list[Cue]
    from_context: bool


class AnalyzeResponse(BaseModel):
    label: Sentiment
    confidence: float
    probabilities: dict[str, float]
    low_confidence: bool
    cleaned_text: str
    words: list[WordScore]
    languages: list[WordLanguage]
    cmi: float
    switches: int
    clauses: list[ClauseSentiment]
    mixed: bool
    time_ms: int


class BatchRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=MAX_BATCH_TEXTS)

    @field_validator("texts")
    @classmethod
    def check_lengths(cls, texts: list[str]) -> list[str]:
        if any(len(t) > MAX_TEXT_CHARS for t in texts):
            raise ValueError(f"Each text must be at most {MAX_TEXT_CHARS} characters")
        return texts


class BatchItem(BaseModel):
    text: str
    label: Sentiment | None
    confidence: float | None


class BatchResponse(BaseModel):
    items: list[BatchItem]
    counts: dict[str, int]
    time_ms: int


def require_model() -> None:
    if "model" not in state:
        raise HTTPException(status_code=503, detail="The model is still loading. Try again in a minute.")


def predict_proba(texts: list[str]) -> np.ndarray:
    if not texts:
        return np.zeros((0, len(LABELS)))
    tokenizer, model = state["tokenizer"], state["model"]
    outputs = []
    with torch.inference_mode():
        for start in range(0, len(texts), BATCH_SIZE):
            batch = tokenizer(
                texts[start : start + BATCH_SIZE],
                padding=True,
                truncation=True,
                max_length=MAX_TOKENS,
                return_tensors="pt",
            )
            outputs.append(torch.softmax(model(**batch).logits.float(), dim=-1).numpy())
    return np.concatenate(outputs)


def _bare(word: str) -> str:
    return word.strip("!?.,")


def pick_words(text: str, words: list[str]) -> list[str]:
    clues = {w for cue in lexicon_score(text)[1] for w in cue["word"].split()} | NEGATORS
    unique = list(dict.fromkeys(_bare(w) for w in words if _bare(w) and _bare(w) not in FILLERS))
    unique.sort(key=lambda w: w not in clues)
    return unique[:MAX_WORDS_EXPLAINED]


def word_importance(text: str, cleaned: str, label_index: int) -> list[WordScore]:
    words = cleaned.split()
    if len(words) == 1:
        return [WordScore(word=words[0], score=0.0)]
    picked = pick_words(text, words)
    if not picked:
        return [WordScore(word=w, score=0.0) for w in words]
    base = predict_proba([cleaned])[0, label_index]
    variants = [" ".join(w for w in words if _bare(w) != target) or target for target in picked]
    drops = base - predict_proba(variants)[:, label_index]
    scores = dict(zip(picked, drops, strict=True))
    return [WordScore(word=w, score=round(float(scores.get(_bare(w), 0.0)), 4)) for w in words]


def elapsed_ms(started: float) -> int:
    return int((time.perf_counter() - started) * 1000)


@app.get("/")
def root():
    return {"name": "ToneLens API", "model": MODEL_ID, "docs": "/docs"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": "model" in state,
        "langid_loaded": state.get("langid") is not None,
    }


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest):
    require_model()
    started = time.perf_counter()
    cleaned = clean_text(request.text)
    if not cleaned:
        raise HTTPException(status_code=422, detail="The text has no words left after cleaning.")

    labels = state["labels"]
    probs = predict_proba([cleaned])[0]
    index = int(np.argmax(probs))
    polarity = float(probs[labels.index("positive")] - probs[labels.index("negative")])

    clauses = analyze_clauses(request.text, clean_text, predict_proba, labels, polarity)

    languages = tag_languages(state.get("langid"), request.text)
    lang_tags = [item["lang"] for item in languages]
    return AnalyzeResponse(
        label=labels[index],
        confidence=round(float(probs[index]), 4),
        probabilities={name: round(float(p), 4) for name, p in zip(labels, probs, strict=True)},
        low_confidence=bool(probs[index] < LOW_CONFIDENCE),
        cleaned_text=cleaned,
        words=word_importance(request.text, cleaned, index) if request.explain else [],
        languages=languages,
        cmi=code_mixing_index(lang_tags),
        switches=language_switches(lang_tags),
        clauses=clauses,
        mixed=is_mixed(clauses),
        time_ms=elapsed_ms(started),
    )


@app.post("/analyze/batch", response_model=BatchResponse)
def analyze_batch(request: BatchRequest):
    require_model()
    started = time.perf_counter()
    labels = state["labels"]
    cleaned = [clean_text(t) for t in request.texts]
    usable = [i for i, c in enumerate(cleaned) if c]
    probs = predict_proba([cleaned[i] for i in usable])
    results = {i: (labels[int(np.argmax(p))], round(float(np.max(p)), 4)) for i, p in zip(usable, probs, strict=True)}
    items = [
        BatchItem(text=text, label=results[i][0], confidence=results[i][1])
        if i in results
        else BatchItem(text=text, label=None, confidence=None)
        for i, text in enumerate(request.texts)
    ]
    counts = {name: sum(item.label == name for item in items) for name in labels}
    return BatchResponse(items=items, counts=counts, time_ms=elapsed_ms(started))
