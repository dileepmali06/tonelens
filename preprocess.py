"""Hinglish-specific text cleaning, identical to the pipeline used to train the model (Notebook 01)."""

import re

import emoji

HINGLISH_NORMALIZATION = {
    "nhi": "nahi", "nai": "nahi", "nahin": "nahi", "nahee": "nahi", "nhin": "nahi",
    "h": "hai", "hy": "hai", "hain": "hain", "hn": "hain",
    "kia": "kya", "kyaa": "kya", "kyu": "kyon", "kyun": "kyon", "kyo": "kyon",
    "bhut": "bahut", "bahot": "bahut", "bohot": "bahut", "bohat": "bahut", "bht": "bahut",
    "acha": "accha", "achha": "accha", "achcha": "accha", "acchha": "accha",
    "pyar": "pyaar", "mujhe": "mujhe", "muje": "mujhe", "mjhe": "mujhe",
    "kr": "kar", "kro": "karo", "krna": "karna", "krte": "karte", "krke": "karke",
    "rha": "raha", "rhe": "rahe", "rhi": "rahi", "gya": "gaya", "gyi": "gayi",
    "thik": "theek", "thk": "theek", "tik": "theek",
    "yr": "yaar", "yar": "yaar", "bhaiya": "bhai", "bhayya": "bhai",
    "sb": "sab", "ab": "ab", "ap": "aap", "apke": "aapke", "apki": "aapki", "apko": "aapko",
    "pls": "please", "plz": "please", "plzz": "please", "u": "you", "ur": "your",
    "bcoz": "because", "bcz": "because", "coz": "because", "cuz": "because",
    "thx": "thanks", "thanx": "thanks", "tnx": "thanks", "gud": "good", "gr8": "great",
}

URL_PATTERN = re.compile(r"(https?://\S+|www\.\S+)", re.IGNORECASE)
MENTION_PATTERN = re.compile(r"@\w+")
ELONGATION_PATTERN = re.compile(r"(\w)\1{2,}")
CAMEL_CASE_PATTERN = re.compile(r"(?<=[a-z])(?=[A-Z])")
MAX_INPUT_CHARS = 1000


def clean_text(text: str) -> str:
    """Return the cleaned form of one piece of Hinglish text."""
    if not isinstance(text, str):
        return ""
    text = text[:MAX_INPUT_CHARS]
    text = URL_PATTERN.sub(" url ", text)
    text = MENTION_PATTERN.sub(" user ", text)
    text = re.sub(r"#(\w+)", lambda m: " " + CAMEL_CASE_PATTERN.sub(" ", m.group(1)) + " ", text)
    text = text.lower().replace("_", " ")
    text = emoji.demojize(text, delimiters=(" emo_", " "))
    text = ELONGATION_PATTERN.sub(r"\1\1", text)
    text = text.replace("'", "")
    text = re.sub(r"[^\w\s!?]", " ", text)
    text = re.sub(r"([!?])\1+", r"\1", text)
    words = [HINGLISH_NORMALIZATION.get(word, word) for word in text.split()]
    return " ".join(words)
