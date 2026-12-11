"""ToneLens: Hinglish sentiment analysis with a fine-tuned MuRIL model."""

import html
import io
import os

import numpy as np
import pandas as pd
import streamlit as st
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

from preprocess import clean_text

MODEL_ID = os.environ.get("MODEL_ID", "dileepmali06/tonelens-muril-hinglish-sentiment")
# The model is loaded in bfloat16, which halves its memory use with the same predictions.
LABELS = ["negative", "neutral", "positive"]
LABEL_STYLE = {
    "negative": {"title": "Negative", "color": "#c93a3b", "soft": "#fbe4e4"},
    "neutral": {"title": "Neutral", "color": "#5f6368", "soft": "#ececec"},
    "positive": {"title": "Positive", "color": "#1b64be", "soft": "#dfeafb"},
}
MAX_WORDS_EXPLAINED = 40
MAX_BATCH_ROWS = 500
EXAMPLES = [
    "Product accha hai but delivery bahut late thi",
    "Yaar ye movie ekdum mast thi, maza aa gaya 😍",
    "Bakwas service, paisa waste, kabhi mat lena",
    "Kal meeting 10 baje hai office mein",
    "Customer care wale phone hi nahi uthate 😡",
]

st.set_page_config(page_title="ToneLens: Hinglish Sentiment Analysis", page_icon="🔍", layout="centered")

st.markdown(
    """
    <style>
    .block-container {max-width: 860px; padding-top: 2rem;}
    .tl-sub {color: #5f6368; font-size: 1rem; margin-top: -0.6rem; margin-bottom: 1.2rem;}
    .tl-result {border-radius: 10px; padding: 1rem 1.2rem; margin: 0.6rem 0 1rem 0;}
    .tl-result h3 {margin: 0; font-size: 1.4rem;}
    .tl-result p {margin: 0.2rem 0 0 0; color: #3c4043;}
    .tl-bar {display: flex; align-items: center; gap: 0.6rem; margin: 0.35rem 0;}
    .tl-bar span.lbl {width: 5.5rem; font-size: 0.95rem;}
    .tl-bar div.track {flex: 1; background: #f1f3f4; border-radius: 6px; height: 0.9rem;}
    .tl-bar div.fill {height: 0.9rem; border-radius: 6px;}
    .tl-bar span.val {width: 3.5rem; text-align: right; font-variant-numeric: tabular-nums;}
    .tl-words {line-height: 2.3; font-size: 1.05rem;}
    .tl-words span {padding: 0.15rem 0.4rem; border-radius: 6px; margin-right: 0.15rem;}
    .tl-note {color: #5f6368; font-size: 0.9rem;}
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_resource(show_spinner="Loading the MuRIL model (first time only)...")
def load_model():
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_ID, dtype=torch.bfloat16).eval()
    id2label = model.config.id2label
    names = [str(id2label[i]).lower() for i in range(len(id2label))]
    if names != LABELS:  # models saved without label names fall back to the training order
        names = LABELS
    return tokenizer, model, names


def predict_proba(texts, tokenizer, model, batch_size=32):
    """Class probabilities for already-cleaned texts."""
    outputs = []
    with torch.inference_mode():
        for start in range(0, len(texts), batch_size):
            batch = tokenizer(texts[start:start + batch_size], padding=True, truncation=True, max_length=64, return_tensors="pt")
            outputs.append(torch.softmax(model(**batch).logits.float(), dim=-1).numpy())
    return np.concatenate(outputs) if outputs else np.zeros((0, len(LABELS)))


def word_importance(cleaned, label_index, tokenizer, model):
    """Leave-one-word-out importance: how much the predicted class probability drops without each word."""
    words = cleaned.split()[:MAX_WORDS_EXPLAINED]
    if len(words) < 2:
        return [(w, 0.0) for w in words]
    base = predict_proba([" ".join(words)], tokenizer, model)[0, label_index]
    variants = [" ".join(words[:i] + words[i + 1:]) for i in range(len(words))]
    probs = predict_proba(variants, tokenizer, model)[:, label_index]
    return list(zip(words, (base - probs).tolist()))


def render_probabilities(probs, names):
    rows = []
    for name, p in sorted(zip(names, probs), key=lambda x: -x[1]):
        style = LABEL_STYLE[name]
        rows.append(
            f'<div class="tl-bar"><span class="lbl">{style["title"]}</span>'
            f'<div class="track"><div class="fill" style="width:{p * 100:.1f}%;background:{style["color"]}"></div></div>'
            f'<span class="val">{p * 100:.1f}%</span></div>'
        )
    st.markdown("".join(rows), unsafe_allow_html=True)


def render_words(scores, label):
    color = LABEL_STYLE[label]["color"]
    peak = max((abs(s) for _, s in scores), default=0) or 1.0
    spans = []
    for word, score in scores:
        strength = min(abs(score) / peak, 1.0)
        shown = html.escape(word.replace("emo_", ":").replace("_", " "))
        if score > 0 and strength > 0.15:
            alpha = int(40 + 180 * strength)
            spans.append(f'<span style="background:{color}{alpha:02x};">{shown}</span>')
        elif score < 0 and strength > 0.15:
            spans.append(f'<span style="text-decoration: line-through; color:#80868b;">{shown}</span>')
        else:
            spans.append(f"<span>{shown}</span>")
    st.markdown(f'<div class="tl-words">{" ".join(spans)}</div>', unsafe_allow_html=True)
    st.markdown(
        f'<p class="tl-note">Shaded words pushed the model towards <b>{LABEL_STYLE[label]["title"]}</b> '
        "(darker = stronger). Struck-through words pushed it away. Text is shown after cleaning.</p>",
        unsafe_allow_html=True,
    )


st.title("ToneLens")
st.markdown(
    '<p class="tl-sub">Sentiment analysis for Hinglish (Hindi-English code-mixed) text, powered by a fine-tuned MuRIL model.</p>',
    unsafe_allow_html=True,
)

tokenizer, model, names = load_model()

tab_single, tab_batch, tab_about = st.tabs(["Analyze Text", "Analyze a File", "About"])

with tab_single:
    if "text" not in st.session_state:
        st.session_state.text = EXAMPLES[0]
    st.markdown("**Try an example**")
    cols = st.columns(len(EXAMPLES))
    for col, example in zip(cols, EXAMPLES):
        if col.button(example[:18] + "…", help=example, use_container_width=True):
            st.session_state.text = example
    text = st.text_area("Hinglish text", key="text", height=110, max_chars=1000,
                        placeholder="Jaise: service achhi thi lekin price thoda zyada hai")
    if st.button("Analyze Sentiment", type="primary", use_container_width=True):
        cleaned = clean_text(text)
        if not cleaned.strip():
            st.warning("Please enter some text to analyze.")
        else:
            probs = predict_proba([cleaned], tokenizer, model)[0]
            label_index = int(np.argmax(probs))
            label = names[label_index]
            style = LABEL_STYLE[label]
            st.markdown(
                f'<div class="tl-result" style="background:{style["soft"]};border-left:6px solid {style["color"]}">'
                f'<h3 style="color:{style["color"]}">{style["title"]}</h3>'
                f"<p>Confidence {probs[label_index] * 100:.1f}%</p></div>",
                unsafe_allow_html=True,
            )
            if probs[label_index] < 0.5:
                st.info("Low confidence: the text may be mixed, sarcastic or neutral. A person should check it.")
            render_probabilities(probs, names)
            st.markdown("#### Words Behind the Decision")
            with st.spinner("Measuring word importance..."):
                render_words(word_importance(cleaned, label_index, tokenizer, model), label)

with tab_batch:
    st.markdown(
        f"Upload a CSV file with a column named **text** (up to {MAX_BATCH_ROWS} rows), for example customer reviews. "
        "ToneLens adds the predicted sentiment and confidence to every row."
    )
    upload = st.file_uploader("CSV file", type=["csv"])
    if upload is not None:
        try:
            frame = pd.read_csv(upload)
        except Exception:
            st.error("The file could not be read as CSV.")
            frame = None
        if frame is not None:
            if "text" not in frame.columns:
                st.error("The file must have a column named 'text'.")
            else:
                frame = frame.head(MAX_BATCH_ROWS).copy()
                cleaned = [clean_text(t) for t in frame["text"].astype(str)]
                with st.spinner(f"Analyzing {len(frame)} rows..."):
                    probs = predict_proba(cleaned, tokenizer, model)
                frame["sentiment"] = [names[i] for i in probs.argmax(axis=1)]
                frame["confidence"] = (probs.max(axis=1) * 100).round(1)
                counts = frame["sentiment"].value_counts().reindex(LABELS, fill_value=0)
                c1, c2, c3 = st.columns(3)
                for col, name in zip((c1, c2, c3), LABELS):
                    col.metric(LABEL_STYLE[name]["title"], f"{counts[name]}", f"{counts[name] / len(frame) * 100:.0f}%", delta_color="off")
                st.dataframe(frame, use_container_width=True, hide_index=True)
                buffer = io.StringIO()
                frame.to_csv(buffer, index=False)
                st.download_button("Download Results (CSV)", buffer.getvalue(), file_name="tonelens_results.csv",
                                   mime="text/csv", use_container_width=True)

with tab_about:
    st.markdown(
        f"""
**Model:** [`{MODEL_ID}`](https://huggingface.co/{MODEL_ID}) (loaded in bfloat16 for low-memory hosting), Google's MuRIL (Multilingual Representations
for Indian Languages) fine-tuned on 14,000 Hinglish tweets from the SentiMix corpus (SemEval-2020 Task 9).

**Test results (3,000 tweets):** accuracy 70.37%, macro-F1 70.81%. It was the best of six models compared in the
project (Naive Bayes, Logistic Regression, Linear SVM, BiLSTM, mBERT and MuRIL).

**How the word highlighting works:** each word is removed in turn and the change in the predicted class's probability
is measured. Words whose removal lowers the probability most are the ones the model relied on.

**Limitations:** the model was trained on tweets, mostly about politics, entertainment and daily life, so it can be
less accurate on other domains such as product reviews. Sarcasm and neutral statements are the most common errors.
Use it to sort and prioritize feedback, and let a person check important cases.

**Project:** MCA Major Project, *Hinglish Code-Mixed Sentiment Analysis Using Machine Learning and Transformer
Models*, Dileep Mali, Amity University Online.
"""
    )
