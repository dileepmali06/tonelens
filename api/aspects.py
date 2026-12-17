import re

from lexicon import NEGATORS, lexicon_score, squash

CONTRAST = ["but", "however", "although", "though", "lekin", "magar", "kintu", "parantu", "jabki", "phir bhi"]
SPLIT_RE = re.compile(
    r"[.!?;,]+\s*|\s+(?=(?:" + "|".join(re.escape(w) for w in CONTRAST) + r")\b)",
    flags=re.IGNORECASE,
)
LEADING_CONTRAST = re.compile(r"^(?:" + "|".join(re.escape(w) for w in CONTRAST) + r")\b\s*", flags=re.IGNORECASE)

# fmt: off
ASPECTS: dict[str, list[str]] = {
    "Delivery": ["delivery", "deliver", "delivered", "courier", "shipping", "shipment", "dispatch", "pahuncha",
                 "pahunchi", "late", "der", "packing", "package", "parcel"],
    "Price": ["price", "prices", "rate", "cost", "costly", "mehenga", "mehnga", "sasta", "daam", "paisa", "paise",
              "rupees", "rs", "value", "worth", "vasool", "discount", "offer"],
    "Product": ["product", "quality", "item", "saman", "samaan", "maal", "phone", "battery", "camera", "screen",
                "kapda", "kapde", "size", "fit", "material", "fabric", "build", "original", "fake"],
    "Service": ["service", "staff", "support", "customer", "care", "behaviour", "behavior", "response", "refund",
                "return", "replace", "replacement", "agent", "call", "phone uthate"],
    "Food": ["khana", "food", "taste", "swad", "thanda", "garam", "spicy", "teekha", "biryani", "pizza"],
    "App": ["app", "website", "site", "crash", "crashes", "bug", "update", "login", "slow", "hang", "otp"],
    "Movie": ["movie", "film", "story", "acting", "actor", "songs", "gaane", "music", "climax", "direction"],
}
# fmt: on
_ASPECT_WORDS = {aspect: {w for w in words if " " not in w} for aspect, words in ASPECTS.items()}
_ASPECT_PHRASES = {aspect: [w for w in words if " " in w] for aspect, words in ASPECTS.items()}

MIN_WORDS = 2
MIN_PARTS = 2
MAX_PARTS = 8


def split_clauses(text: str) -> list[str]:
    pieces = [LEADING_CONTRAST.sub("", p).strip() for p in SPLIT_RE.split(text)]
    parts: list[str] = []
    for piece in pieces:
        if not piece:
            continue
        if parts and len(piece.split()) < MIN_WORDS:
            parts[-1] = f"{parts[-1]} {piece}"
        else:
            parts.append(piece)
    if len(parts) > 1 and len(parts[0].split()) < MIN_WORDS:
        parts[1] = f"{parts[0]} {parts[1]}"
        parts.pop(0)
    if len(parts) > MAX_PARTS:
        parts[MAX_PARTS - 1 :] = [" ".join(parts[MAX_PARTS - 1 :])]
    return parts


def detect_aspect(part: str) -> str:
    words = re.findall(r"[a-z]+", part.lower())
    lowered = part.lower()
    best, best_hits = "General", 0
    for aspect in ASPECTS:
        hits = sum(w in _ASPECT_WORDS[aspect] for w in words)
        hits += sum(phrase in lowered for phrase in _ASPECT_PHRASES[aspect])
        if hits > best_hits:
            best, best_hits = aspect, hits
    return best


MODEL_WEIGHT = 0.4
LEXICON_WEIGHT = 0.6
LEAN = 0.15
NEGATED_TRUST = 0.3
CONTEXT_WEIGHT = 0.4


def _label(score: float) -> str:
    return "positive" if score >= LEAN else "negative" if score <= -LEAN else "neutral"


def _has_negator(text: str) -> bool:
    return any(word in NEGATORS for word in re.findall(r"[a-z']+", text.lower()))


def analyze_clauses(text: str, clean, predict, labels: list[str], overall_polarity: float = 0.0) -> list[dict]:
    parts = split_clauses(text)
    if len(parts) < MIN_PARTS:
        return []
    cleaned = [clean(p) for p in parts]
    usable = [i for i, c in enumerate(cleaned) if c]
    if len(usable) < MIN_PARTS:
        return []
    probs = predict([cleaned[i] for i in usable])
    pos, neg = labels.index("positive"), labels.index("negative")

    results = []
    for i, row in zip(usable, probs, strict=True):
        model_polarity = float(row[pos] - row[neg])
        raw, cues = lexicon_score(parts[i])
        if cues:
            score = MODEL_WEIGHT * model_polarity + LEXICON_WEIGHT * squash(raw)
        elif _has_negator(parts[i]):
            score = (1 - CONTEXT_WEIGHT) * NEGATED_TRUST * model_polarity + CONTEXT_WEIGHT * overall_polarity
        else:
            score = (1 - CONTEXT_WEIGHT) * model_polarity + CONTEXT_WEIGHT * overall_polarity
        results.append(
            {
                "text": parts[i],
                "aspect": detect_aspect(parts[i]),
                "label": _label(score),
                "score": round(score, 4),
                "model_polarity": round(model_polarity, 4),
                "cues": cues,
            }
        )
    return results


MIXED_SHARE = 0.25


def is_mixed(clauses: list[dict]) -> bool:
    pos = sum(1 for c in clauses if c["label"] == "positive")
    neg = sum(1 for c in clauses if c["label"] == "negative")
    return min(pos, neg) >= 1 and min(pos, neg) / (pos + neg) >= MIXED_SHARE


PARTS_MIN_SCORE = 0.25
PARTS_AGREEMENT = 0.75
MODEL_SURE = 0.60


def overall_from_parts(clauses: list[dict], model_label: str, model_confidence: float) -> str | None:
    if len(clauses) < MIN_PARTS:
        return None
    if model_label != "neutral" and model_confidence >= MODEL_SURE:
        return None
    average = sum(c["score"] for c in clauses) / len(clauses)
    if abs(average) < PARTS_MIN_SCORE:
        return None
    side = "positive" if average > 0 else "negative"
    decided = [c for c in clauses if c["label"] != "neutral"]
    if not decided:
        return None
    agree = sum(1 for c in decided if c["label"] == side) / len(decided)
    if agree < PARTS_AGREEMENT or side == model_label:
        return None
    return side


WORDS_STRONG = 0.75


def overall_from_words(text: str, model_label: str, model_polarity: float) -> tuple[str | None, list[dict]]:
    raw, cues = lexicon_score(text)
    if not cues or abs(squash(raw)) < WORDS_STRONG:
        return None, []
    label = _label(MODEL_WEIGHT * model_polarity + LEXICON_WEIGHT * squash(raw))
    if label in ("neutral", model_label):
        return None, []
    return label, cues
