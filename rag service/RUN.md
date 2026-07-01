# Darija Customer Support Bot — Run Guide

## Prerequisites

- Python 3.10+
- PostgreSQL running on `localhost:5433` (or update `DB_CONFIG` in `main.py`)
- `pgvector` extension installed in PostgreSQL

## Setup

```bash
# 1. Create virtual environment
python -m venv .venv
.venv\Scripts\activate

# 2. Install dependencies
pip install fastapi uvicorn psycopg2-binary pgvector sentence-transformers torch transformers pydantic numpy

# 3. Ensure PostgreSQL is running with pgvector
#    Database: chatbot_db, User: postgres, Password: 2163, Port: 5433
```

## Run

```bash
# Start the API server
python main.py
```

Server starts at **http://localhost:8000**

## Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/chat` | Main chat (`{"message": "..."}`) |
| POST | `/ingest` | Add QA to knowledge base |
| POST | `/batch-ingest` | Seed sample QA data |
| GET | `/track-order/{id}` | Track order (e.g. ORD-10003) |
| POST | `/handoff` | Request human agent |
| POST | `/feedback` | Rate bot response (1-5) |
| GET | `/analytics` | Aggregate stats JSON |
| GET | `/admin/handoffs` | List handoff requests |
| POST | `/admin/handoffs/resolve` | Mark handoff resolved |
| GET | `/dashboard` | Analytics dashboard (HTML) |

## Run Tests

```bash
# In a separate terminal (server must be running)
python test_rag_api.py
```

## Sample Chat Messages

- `"fin wasal talabiya ORD-10003?"` — tracking (auto-detects order ID)
- `"baghi nreturni produit"` — return item
- `"ashmn kayn chi promotion?"` — check promo
- `"I want to speak to a human"` — handoff
- `"What is your return policy?"` — knowledge base
