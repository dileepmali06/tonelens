# ToneLens API

FastAPI service for Hinglish sentiment analysis with a fine-tuned MuRIL model.

## What it returns

`POST /analyze` with `{"text": "...", "explain": true}` returns:

- `label`, `confidence`, `probabilities`: the sentiment of the whole text
- `words`: how much each word pushed the answer (leave-one-word-out)
- `languages`, `cmi`, `switches`: Hindi / English tag per word and the Code-Mixing Index
- `clauses`, `mixed`: the mood of each part of a review and its topic (Product, Delivery, Price, ...)

The final `label` always comes from the model. Part moods and review phrases only explain it: on the test set,
letting them overrule the model lowered macro-F1 from 71.4 to 70.9, so they do not change the answer.

`POST /analyze/batch` with `{"texts": [...]}` (up to 200) returns a label per text and the counts.
Interactive docs are at `/docs`.

## Files

| File | Purpose |
| --- | --- |
| `main.py` | endpoints, request limits, model loading |
| `preprocess.py` | text cleaning, the same as used for training |
| `aspects.py` | clause splitting, topics, and how parts and phrases may overrule the model |
| `lexicon.py` | Hinglish review words and phrases with weights |
| `langid.py` | word-level Hindi / English tagging and the Code-Mixing Index |
| `models/langid_model.joblib` | the trained language ID model (scikit-learn 1.6.1) |

## Run locally

```bash
python -m venv .venv && .venv\Scripts\activate      # Windows; on Linux/macOS: source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn main:app --reload                            # http://localhost:8000/docs
```

## Test and lint

```bash
pytest          # 54 tests, no model download needed
ruff check . && ruff format --check .
```

## Settings

| Variable | Default |
| --- | --- |
| `MODEL_ID` | `dileepmali06/tonelens-muril-hinglish-sentiment-v2` |
| `ALLOWED_ORIGINS` | `http://localhost:3000` (comma-separated list of sites allowed to call the API) |

## Deploy (Azure App Service, Linux, Python 3.11)

Startup command: `gunicorn -w 1 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000 --timeout 600 main:app`

```powershell
tar -a -c -f ..\api-deploy.zip main.py preprocess.py langid.py lexicon.py aspects.py requirements.txt models
az webapp deploy --resource-group tonelens-rg --name tonelens-api-dileep --src-path ..\api-deploy.zip --type zip --async true
```

Do not change app settings while a deployment is running: the settings change restarts the build container
and leaves the deployment half done.
