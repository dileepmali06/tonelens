from typing import cast

import numpy as np
import pytest

from aspects import (
    analyze_clauses,
    detect_aspect,
    is_mixed,
    split_clauses,
)
from langid import code_mixing_index, language_switches, strip_edges, tag_languages
from lexicon import lexicon_score, squash
from preprocess import clean_text

LABELS = ["negative", "neutral", "positive"]


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("NHI chahiye!!!", "nahi chahiye!"),
        ("sooooo good", "soo good"),
        ("@user check https://x.co #BestPhoneEver", "user check url best phone ever"),
        ("nhi chahiye yr", "nahi chahiye yaar"),
        ("उत्पाद अच्छा नहीं है।", "उत्पाद अच्छा नहीं है"),
    ],
)
def test_clean_text(raw, expected):
    assert clean_text(raw) == expected


def test_clean_text_turns_emojis_into_words():
    assert "emo_smiling_face_with_heart" in clean_text("mast 😍")


@pytest.mark.parametrize("raw", ["", "   ", "!!!", "...."])
def test_clean_text_can_be_empty(raw):
    assert clean_text(raw) in ("", "!")


def test_clean_text_rejects_non_strings():
    assert clean_text(cast(str, None)) == ""


@pytest.mark.parametrize(
    ("text", "sign"),
    [
        ("product bahut accha hai", 1),
        ("delivery bahut late thi", -1),
        ("accha nahi hai", -1),
        ("paisa vasool", 1),
        ("Is price range mein better options available hain", -1),
        ("Isse better phone is price mein nahi milega", 1),
        ("Quality bilkul low-grade hai", -1),
        ("Storage space bhi kaafi bada hai", 1),
        ("maine bohot badi galti ki", -1),
        ("not very good quality", -1),
        ("delivery time par nahi aayi", -1),
    ],
)
def test_lexicon_sign(text, sign):
    score, cues = lexicon_score(text)
    assert cues
    assert np.sign(score) == sign


def test_lexicon_finds_nothing_in_plain_text():
    assert lexicon_score("kal meeting 10 baje hai") == (0.0, [])


def test_intensifier_through_filler():
    plain, _ = lexicon_score("kharab raha")
    strong, _ = lexicon_score("bahut hi kharab raha")
    assert strong < plain < 0


def test_squash_is_bounded():
    assert -1 < squash(-5) < squash(0) == 0 < squash(5) < 1


def test_split_at_contrast_words_and_punctuation():
    assert split_clauses("Product accha hai but delivery bahut late thi") == [
        "Product accha hai",
        "delivery bahut late thi",
    ]
    assert split_clauses("Mast. Bahut accha.") == ["Mast Bahut accha"]


def test_par_does_not_split():
    assert len(split_clauses("phone table par rakha tha")) == 1


def test_split_caps_the_number_of_parts_without_losing_text():
    parts = split_clauses(", ".join([f"hissa number {i}" for i in range(20)]))
    assert len(parts) == 8
    assert parts[-1].endswith("hissa number 19")


@pytest.mark.parametrize(
    ("part", "aspect"),
    [
        ("delivery bahut late thi", "Delivery"),
        ("price zyada hai", "Price"),
        ("customer support ne phone uthate hi nahi", "Service"),
        ("kal hum ghar gaye", "General"),
    ],
)
def test_detect_aspect(part, aspect):
    assert detect_aspect(part) == aspect


def fake_predict(rows: list[list[float]]):

    def predict(texts):
        return np.array(rows[: len(texts)])

    return predict


def test_lexicon_overrules_a_wrong_model_on_a_part():
    parts = analyze_clauses(
        "Product accha hai but delivery bahut late thi",
        str.lower,
        fake_predict([[0.1, 0.2, 0.7], [0.1, 0.2, 0.7]]),
        LABELS,
    )
    assert [p["label"] for p in parts] == ["positive", "negative"]
    assert is_mixed(parts)


def test_context_decides_a_part_without_clues():
    text = "Lakdi kaafi majboot hai. Almari ka rang neela hai"
    parts = analyze_clauses(text, str.lower, fake_predict([[0.1, 0.1, 0.8], [0.3, 0.4, 0.3]]), LABELS, 0.9)
    assert parts[1]["cues"] == []
    assert parts[1]["label"] == "positive"


def test_one_part_text_has_no_clauses():
    assert analyze_clauses("bahut accha hai", str.lower, fake_predict([[0, 0, 1]]), LABELS) == []


def test_one_odd_part_is_not_a_mixed_review():
    parts = [{"label": "positive"}] + [{"label": "negative"}] * 8
    assert not is_mixed(parts)
    assert is_mixed([{"label": "positive"}, {"label": "negative"}])


def test_code_mixing_index():
    assert code_mixing_index([]) == 0.0
    assert code_mixing_index(["hi", "hi", "other"]) == 0.0
    assert code_mixing_index(["hi", "en", "hi", "en"]) == 50.0


def test_language_switches_ignore_other():
    assert language_switches(["hi", "other", "en", "en", "hi"]) == 2


def test_tag_languages_without_a_model():
    assert tag_languages(None, "kuch bhi") == []


@pytest.mark.parametrize(
    ("word", "core"),
    [("thi.", "thi"), ("(creaking)", "creaking"), ("10/10", "10/10"), ("😍", ""), ("अच्छा।", "अच्छा"), ("हैं,", "हैं")],
)
def test_strip_edges(word, core):
    assert strip_edges(word) == core


def test_strip_edges_is_fast_on_long_punctuation():
    assert strip_edges("!" * 50_000 + "a" + "!" * 50_000) == "a"


@pytest.mark.parametrize(
    ("text", "phrase"),
    [
        ("Jo photo mein dikhaya hai usse alag aur sasta maal bheja hai", "sasta maal"),
        ("Ekdum third-class product hai", "third class"),
        ("Original ke naam pe ekdum duplicate maal", "original ke naam pe"),
        ("Ek star bhi dene ka mann nahi hai", "ek star bhi dene ka mann nahi"),
        ("ek star bhi nahi diya", "ek star bhi nahi"),
        ("Customer care wale bas time pass kar rahe hain", "time pass kar rahe"),
        ("koi pickup karne nahi aa raha", "karne nahi aa raha"),
    ],
)
def test_complaint_phrases(text, phrase):
    score, cues = lexicon_score(text)
    assert score < 0
    assert {"word": phrase, "effect": "negative"} in cues


@pytest.mark.parametrize("text", ["price mein sasta hai", "sasta aur accha phone hai", "original product mila"])
def test_cheap_and_original_still_praise_on_their_own(text):
    assert lexicon_score(text)[0] > 0
