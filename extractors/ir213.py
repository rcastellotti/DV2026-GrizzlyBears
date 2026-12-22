"""Export the FRED IR213 import price index to ``src/data/consumer-prices.json``.

Reads ``data/ir213.csv``, the CSV download for FRED series IR213 (Import Price
Index (End Use): Computers, Peripherals and Semiconductors, index 2000=100,
monthly, not seasonally adjusted). Blank observations are excluded and the
remaining rows are exported oldest first.

Run from the repository root.
"""

import csv
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "ir213.csv"
DESTINATION = ROOT / "src" / "data" / "consumer-prices.json"
COLUMNS = ["observation_date", "IR213"]


def parse_date(value):
    text = str(value).strip()
    return date.fromisoformat(text) if text else None


def parse_number(value):
    text = str(value).strip().replace(",", "")
    if not text:
        return None
    number = float(text)
    return number if number > 0 else None


def extract():
    with SOURCE.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        headers = [header.strip() for header in (reader.fieldnames or [])]
        missing = [column for column in COLUMNS if column not in headers]
        if missing:
            raise ValueError(f"Missing columns in {SOURCE.name}: {', '.join(missing)}.")

        observations = []
        excluded = 0
        for raw_row in reader:
            row = {
                (key or "").strip(): (value or "").strip()
                for key, value in raw_row.items()
                if key is not None
            }
            if not any(row.values()):
                continue
            observation_date = parse_date(row.get("observation_date"))
            if observation_date is None:
                continue
            index_value = parse_number(row.get("IR213"))
            if index_value is None:
                excluded += 1
                continue
            observations.append(
                {
                    "date": observation_date.isoformat(),
                    "indexValue": round(index_value, 6),
                }
            )

    if not observations:
        raise ValueError(f"No valid observations found in {SOURCE.name}.")

    observations.sort(key=lambda observation: observation["date"])
    dates = [observation["date"] for observation in observations]
    if len(set(dates)) != len(dates):
        raise ValueError(f"Duplicate observation dates found in {SOURCE.name}.")

    return {
        "title": "Import Price Index (End Use): Computers, Peripherals and Semiconductors",
        "seriesId": "IR213",
        "unit": "Index 2000=100, not seasonally adjusted",
        "startDate": dates[0],
        "endDate": dates[-1],
        "excludedRows": excluded,
        "note": (
            "Monthly index values from data/ir213.csv; rows without a positive index value are "
            "excluded. Source: U.S. Bureau of Labor Statistics, U.S. Import and Export Price "
            "Indexes, retrieved from FRED, Federal Reserve Bank of St. Louis."
        ),
        "observations": observations,
    }


def main():
    output = extract()
    DESTINATION.parent.mkdir(parents=True, exist_ok=True)
    DESTINATION.write_text(
        json.dumps(output, ensure_ascii=False, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    print(
        f"Wrote {len(output['observations'])} observations "
        f"({output['startDate']} – {output['endDate']}) to {DESTINATION.relative_to(ROOT)}; "
        f"excluded {output['excludedRows']} rows without a positive index value."
    )


if __name__ == "__main__":
    main()
