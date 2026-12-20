#!/bin/sh
export HF_HOME="${HF_HOME:-/home/hf_cache}"
python -m streamlit run app.py --server.port "${PORT:-8000}" --server.address 0.0.0.0
