# ToneLens

**Sentiment analysis for Hinglish (Hindi-English code-mixed) text.**

ToneLens reads text such as *"Product accha hai but delivery bahut late thi"* and tells you whether it is
**negative**, **neutral** or **positive**, how confident it is, and which words drove the decision.

**Live app:** https://tonelens.dileepmali.me

--- 

## Features

- **Analyze Text:** type or paste any Hinglish sentence and get the sentiment, the confidence and the probability of each class.
- **Words Behind the Decision:** every word is highlighted by how much it pushed the model towards its answer.
- **Analyze a File:** upload a CSV with a `text` column (up to 500 rows), see the sentiment split and download the results.
- **Low-confidence warning:** when the model is unsure (below 50%), the app says so, so a person can check the case.

## Model

| | |
|---|---|
| Base model | Google MuRIL (`google/muril-base-cased`) |
| Fine-tuned model | [dileepmali06/tonelens-muril-hinglish-sentiment](https://huggingface.co/dileepmali06/tonelens-muril-hinglish-sentiment) |
| Training data | SentiMix Hinglish corpus, SemEval-2020 Task 9 (14,000 tweets) |
| Test accuracy | 70.37% (3,000 tweets) |
| Test macro-F1 | 70.81% |

MuRIL was the best of six models compared in the project: Naive Bayes, Logistic Regression, Linear SVM, BiLSTM,
mBERT and MuRIL.

## Project structure

```
tonelens/
├── app.py               Streamlit web app (UI, prediction, word importance)
├── preprocess.py        Hinglish text cleaning, same as used in training
├── requirements.txt     Python dependencies (CPU-only PyTorch)
├── startup.sh           Start command for Azure App Service
├── Dockerfile           Container build, for any Docker host
├── sample_reviews.csv   Example file for the "Analyze a File" tab
└── .streamlit/
    └── config.toml      Theme and server settings
```

## Run locally

Requires Python 3.10 or newer.

```bash
git clone https://github.com/dileepmali06/tonelens.git
cd tonelens
python -m venv .venv
.venv\Scripts\activate        # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
streamlit run app.py
```

The app opens at http://localhost:8501. The first start downloads the model (about 950 MB) from Hugging Face.

## Deployment

The live app runs on **Azure App Service** (Linux, Python 3.11) with the start command:

```bash
sh startup.sh
```

It can also run in any Docker host:

```bash
docker build -t tonelens .
docker run -p 8501:8501 tonelens
```

Set the `MODEL_ID` environment variable to use a different Hugging Face model.

## Limitations

The model was trained on tweets, so it can be less accurate on other domains such as product reviews. Sarcasm and
neutral statements are the most common errors. Use it to sort and prioritize feedback, and let a person check
important cases.

## About

MCA Major Project, *Hinglish Code-Mixed Sentiment Analysis Using Machine Learning and Transformer Models*,
by **Dileep Mali**, Amity University Online (2025–2027).

Dataset: Patwa, P., et al. (2020). SemEval-2020 Task 9: Overview of sentiment analysis of code-mixed tweets.
*Proceedings of the 14th Workshop on Semantic Evaluation*, 774–790.
