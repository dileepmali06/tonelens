#!/bin/sh
# Start command for Azure App Service (Linux, Python).
# Keeps the downloaded model on the persistent /home disk so restarts don't download it again.
export HF_HOME="${HF_HOME:-/home/hf_cache}"
python -m streamlit run app.py --server.port "${PORT:-8000}" --server.address 0.0.0.0
