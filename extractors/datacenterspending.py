"""Export US data center construction spending to ``src/data/datacenter-development.json``.

Reads ``data/datacenterspending.csv``. The figures are U.S. Census Bureau
Construction Spending. The source file lists monthly private data center
construction spending at a seasonally adjusted annual rate in millions of US
dollars, newest month first. Month-year dates use the format
``MM-YY`` and may carry a ``p`` (preliminary) or ``r`` (revised) suffix.

Run from the repository root.
"""

import csv
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "datacenterspending.csv"
DESTINATION = ROOT / "src" / "data" / "datacenter-development.json"
DATE_PATTERN = re.compile(r"^(\d{2})-(\d{2})([pr]?)$")


def parse_month(value):
    match = DATE_PATTERN.match(str(value).strip())
    if not match:
        raise ValueError(f"Unrecognized month-year value: {value!r}")
    month, short_year, status = match.groups()
    month_number = int(month)
    if not 1 <= month_number <= 12:
        raise ValueError(f"Invalid month in {value!r}")
    return date(2000 + int(short_year), month_number, 1), status


def parse_number(value):
    text = str(value).strip().replace(",", "")
    if not text:
        return None
    return float(text)


def extract():
    observations = []
    with SOURCE.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.reader(handle)
        headers = next(reader, None)
        if headers is None or len(headers) < 2:
            raise ValueError(f"Unexpected header in {SOURCE.name}.")
        for raw_row in reader:
            if not raw_row or not any(cell.strip() for cell in raw_row):
                continue
            observation_date, status = parse_month(raw_row[0])
            amount_millions = parse_number(raw_row[1])
            if amount_millions is None or amount_millions <= 0:
                continue
            observations.append(
                {
                    "date": observation_date.isoformat(),
                    "amountUsdBillions": round(amount_millions / 1000, 3),
                    "status": {"p": "preliminary", "r": "revised"}.get(status),
                }
            )

    if not observations:
        raise ValueError(f"No valid observations found in {SOURCE.name}.")

    observations.sort(key=lambda observation: observation["date"])
    dates = [observation["date"] for observation in observations]
    if len(set(dates)) != len(dates):
        raise ValueError(f"Duplicate observation dates found in {SOURCE.name}.")

    return {
        "title": "Private data center construction spending",
        "unit": "USD billions, seasonally adjusted annual rate",
        "startDate": dates[0],
        "endDate": dates[-1],
        "note": (
            "Monthly private data center construction spending at a seasonally adjusted annual "
            "rate. Source: U.S. Census Bureau, Construction Spending (Value of Construction Put "
            "in Place). Values converted from millions to billions of USD; 'p' and 'r' month "
            "suffixes in the source CSV mark preliminary and revised figures."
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
        f"({output['startDate']} – {output['endDate']}) to {DESTINATION.relative_to(ROOT)}."
    )


if __name__ == "__main__":
    main()
