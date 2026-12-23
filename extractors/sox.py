"""Export daily PHLX Semiconductor Index (SOX) history to ``src/data/sox-history.json``.

Reads ``data/sox.csv``. The file stores rows in reverse chronological order and
includes placeholder rows with a zero index value (market holidays and the
current, not-yet-populated session). Those rows are excluded, the remaining
observations are sorted oldest first, and missing intraday ranges are exported
as ``null``.

Run from the repository root.
"""

import csv
import json
import math
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "sox.csv"
DESTINATION = ROOT / "src" / "data" / "sox-history.json"
COLUMNS = ["Trade Date", "Index Value", "Net Change", "High", "Low"]


def parse_date(value):
    text = str(value).strip()
    if not text:
        return None
    try:
        return datetime.strptime(text, "%m/%d/%Y").date()
    except ValueError:
        return date.fromisoformat(text[:10])


def parse_number(value):
    if value is None:
        return None
    text = str(value).strip().replace(",", "")
    if not text:
        return None
    try:
        number = float(text)
    except ValueError:
        return None
    return number if math.isfinite(number) else None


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
            trade_date = parse_date(row.get("Trade Date"))
            if trade_date is None:
                continue
            index_value = parse_number(row.get("Index Value"))
            if index_value is None or index_value <= 0:
                excluded += 1
                continue

            net_change = parse_number(row.get("Net Change"))
            high = parse_number(row.get("High"))
            low = parse_number(row.get("Low"))
            observations.append(
                {
                    "date": trade_date.isoformat(),
                    "indexValue": round(index_value, 6),
                    "netChange": None if net_change is None else round(net_change, 6),
                    "high": None if high is None or high <= 0 else round(high, 6),
                    "low": None if low is None or low <= 0 else round(low, 6),
                }
            )

    if not observations:
        raise ValueError(f"No valid observations found in {SOURCE.name}.")

    observations.sort(key=lambda observation: observation["date"])
    dates = [observation["date"] for observation in observations]
    if len(set(dates)) != len(dates):
        raise ValueError(f"Duplicate trade dates found in {SOURCE.name}.")

    return {
        "title": "PHLX Semiconductor Index (SOX)",
        "unit": "Index points",
        "startDate": dates[0],
        "endDate": dates[-1],
        "excludedRows": excluded,
        "note": (
            "Daily index values from data/sox.csv. Rows without a positive index value are "
            "excluded; intraday high/low values reported as zero by the source are exported "
            "as null."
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
