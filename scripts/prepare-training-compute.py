"""Prepare Epoch AI's notable-model snapshot for the training-compute ridgeline.

Download https://epoch.ai/data/notable_ai_models.csv to
data/epoch-notable-ai-models.csv, then run this script from the repository root.
"""

import csv
import json
import math
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/epoch-notable-ai-models.csv"
models = []
eligible = 0
with SOURCE.open(newline="", encoding="utf-8-sig") as source:
    for row in csv.DictReader(source):
        try:
            published = date.fromisoformat(row["Publication date"])
        except ValueError:
            continue
        if not 2012 <= published.year <= 2025:
            continue
        eligible += 1
        try:
            compute = float(row["Training compute (FLOP)"])
        except ValueError:
            continue
        if not math.isfinite(compute) or compute <= 0:
            continue
        models.append({
            "name": row["Model"],
            "date": published.isoformat(),
            "computeFlop": compute,
            "organization": row["Organization"],
            "confidence": row["Confidence"] or "Not specified",
        })

models.sort(key=lambda model: (model["date"], model["name"]))
output = {
    "source": "https://epoch.ai/data/notable_ai_models.csv",
    "downloaded": "2026-12-04",
    "startYear": 2012,
    "endYear": 2025,
    "eligibleModels": eligible,
    "excludedMissingCompute": eligible - len(models),
    "models": models,
}
destination = ROOT / "src/data/ai-training-compute.json"
destination.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n")
print(f"Wrote {len(models)} models; excluded {eligible - len(models)} without positive finite compute.")
