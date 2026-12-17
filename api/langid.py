import logging
import re
from itertools import pairwise
from pathlib import Path

import joblib

log = logging.getLogger("tonelens")

MODEL_PATH = Path(__file__).parent / "models" / "langid_model.joblib"
HAS_LETTER = re.compile(r"[^\W\d_]")
EDGE_PUNCT = re.compile(r"^[^\w]+|[^\w]+$")


def load_langid():
    if not MODEL_PATH.exists():
        log.warning("Language ID model not found at %s; language tags are turned off", MODEL_PATH)
        return None
    return joblib.load(MODEL_PATH)


def tag_languages(model, text: str) -> list[dict]:
    words = text.split()
    if model is None or not words:
        return []
    core = [EDGE_PUNCT.sub("", w) for w in words]
    to_predict = [i for i, c in enumerate(core) if HAS_LETTER.search(c) and not c.lower().startswith("http")]
    tags = ["other"] * len(words)
    if to_predict:
        for i, tag in zip(to_predict, model.predict([core[i] for i in to_predict]), strict=True):
            tags[i] = str(tag)
    return [{"word": w, "lang": t} for w, t in zip(words, tags, strict=True)]


def code_mixing_index(tags: list[str]) -> float:
    n = len(tags)
    u = tags.count("other")
    if n in (0, u):
        return 0.0
    dominant = max(tags.count("hi"), tags.count("en"))
    return round(100 * (1 - dominant / (n - u)), 1)


def language_switches(tags: list[str]) -> int:
    langs = [t for t in tags if t != "other"]
    return sum(a != b for a, b in pairwise(langs))
