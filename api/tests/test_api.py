import numpy as np
import pytest
from fastapi.testclient import TestClient

import main


def fake_predict(texts):
    rows = []
    for text in texts:
        if "late" in text or "kharab" in text:
            rows.append([0.8, 0.1, 0.1])
        elif "accha" in text:
            rows.append([0.1, 0.1, 0.8])
        else:
            rows.append([0.2, 0.6, 0.2])
    return np.array(rows) if rows else np.zeros((0, 3))


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(main, "predict_proba", fake_predict)
    monkeypatch.setattr(main, "state", {"model": object(), "labels": main.LABELS, "langid": None})
    return TestClient(main.app)


def test_root_and_health(client):
    assert client.get("/").json()["name"] == "ToneLens API"
    assert client.get("/health").json() == {"status": "ok", "model_loaded": True, "langid_loaded": False}


def test_analyze_one_part(client):
    body = client.post("/analyze", json={"text": "Product bahut accha hai"}).json()
    assert body["label"] == "positive"
    assert body["clauses"] == []
    assert len(body["words"]) == 4
    assert set(body["probabilities"]) == set(main.LABELS)


def test_analyze_mixed_review(client):
    body = client.post("/analyze", json={"text": "Product accha hai but delivery bahut late thi"}).json()
    assert [c["label"] for c in body["clauses"]] == ["positive", "negative"]
    assert body["mixed"] is True


@pytest.mark.parametrize(
    "text",
    [
        "Product accha hai but delivery bahut late thi",
        "Bilkul bekar quality, paisa barbaad, fitting kharab",
        "Isse better phone is price mein nahi milega",
        "kal meeting hai",
    ],
)
def test_single_and_batch_give_the_same_label(client, text):
    single = client.post("/analyze", json={"text": text}).json()
    batch = client.post("/analyze/batch", json={"texts": [text]}).json()
    assert single["label"] == batch["items"][0]["label"]
    assert single["confidence"] == batch["items"][0]["confidence"]


def test_analyze_without_explanation(client):
    body = client.post("/analyze", json={"text": "accha hai", "explain": False}).json()
    assert body["words"] == []


@pytest.mark.parametrize("payload", [{}, {"text": ""}, {"text": "a" * 1001}, {"text": 5}])
def test_analyze_rejects_bad_input(client, payload):
    assert client.post("/analyze", json=payload).status_code == 422


def test_analyze_rejects_text_with_nothing_left(client):
    response = client.post("/analyze", json={"text": "..."})
    assert response.status_code == 422
    assert "no words" in response.json()["detail"]


def test_batch_counts_and_empty_rows(client):
    body = client.post("/analyze/batch", json={"texts": ["accha hai", "late tha", "..."]}).json()
    assert [i["label"] for i in body["items"]] == ["positive", "negative", None]
    assert body["counts"] == {"negative": 1, "neutral": 0, "positive": 1}


@pytest.mark.parametrize("texts", [[], ["ok"] * 201, ["a" * 1001]])
def test_batch_limits(client, texts):
    assert client.post("/analyze/batch", json={"texts": texts}).status_code == 422


def test_model_still_loading(monkeypatch):
    monkeypatch.setattr(main, "state", {})
    response = TestClient(main.app).post("/analyze", json={"text": "accha"})
    assert response.status_code == 503


def test_cors_allows_only_listed_sites(client):
    allowed = client.options(
        "/analyze", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST"}
    )
    blocked = client.options(
        "/analyze", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"}
    )
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:3000"
    assert "access-control-allow-origin" not in blocked.headers


def test_long_review_keeps_clue_words_at_the_end():
    words = ("bed " + "aur ye wo hai ki ka " * 10 + "mera experience accha tha " * 6 + "recommend nahi karunga").split()
    picked = main.pick_words(" ".join(words), words)
    assert len(picked) <= main.MAX_WORDS_EXPLAINED
    assert "nahi" in picked
    assert not set(picked) & main.FILLERS
    assert len(picked) == len(set(picked))


def test_word_importance_scores_every_word_with_few_model_calls(monkeypatch):
    calls = []

    def counting_predict(texts):
        calls.append(len(texts))
        return fake_predict(texts)

    monkeypatch.setattr(main, "predict_proba", counting_predict)
    text = " ".join(["product accha hai aur delivery late thi"] * 12)
    scores = main.word_importance(text, text, 2)
    assert len(scores) == len(text.split())
    assert sum(calls) <= main.MAX_WORDS_EXPLAINED + 1
    assert all(s.score == 0.0 for s in scores if s.word in main.FILLERS)


def test_parts_without_clues_are_marked(client):
    body = client.post("/analyze", json={"text": "Product accha hai but kal meeting hai"}).json()
    assert [c["from_context"] for c in body["clauses"]] == [False, True]
