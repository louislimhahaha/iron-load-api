# iron-load-api

Zero-dependency Node.js REST service for tracking strength-training tonnage, Epley estimated 1RM, and Muay Thai conditioning RPE load.

## Endpoints
- `GET /health` — Service health probe
- `GET /api/sessions` — List recorded training sessions and aggregate volume
- `POST /api/sessions` — Validate and compute session tonnage + Epley 1RM (`weightKg`, `reps`, `sets`, `rpe`)

## Run Tests

```bash
npm test
```

## 1RM Formula
Uses the Epley approximation: `1RM = weight * (1 + reps / 30)`.

