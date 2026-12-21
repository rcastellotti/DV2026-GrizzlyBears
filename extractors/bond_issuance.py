"""Export quarterly hyperscaler bond issuance to ``src/data/bond-issuance.json``.

Based on the methodology in
https://github.com/rcastellotti/DV2026-GrizzlyBears/issues/55, with validation
and local caching added.

Gross debt issuance for Alphabet, Amazon, Meta, Microsoft, and Oracle is
recovered from SEC EDGAR Company Facts XBRL tags by differencing year-to-date
values into calendar quarters. Companies report debt proceeds under different
tags, so the tags below are tried in priority order. Missing quarters are
treated as zero, matching the chart in issue #55.

The EDGAR company facts are read from ``data/capex/<TICKER>.json`` when present
(the same cache used by ``extractors/capexes.py``); missing files are fetched
from EDGAR and cached there. Set ``SEC_USER_AGENT`` to override the default
User-Agent sent to EDGAR.

Run from the repository root.
"""

import json
import os
import urllib.request
from datetime import date
from pathlib import Path

import pandas as pd

FIRST_QUARTER = "2021Q1"
LAST_QUARTER = "2026Q3"  # 2026Q4 is incomplete
QUARTERS = pd.period_range(FIRST_QUARTER, LAST_QUARTER, freq="Q-DEC")

COMPANIES = {
    "Alphabet": ("GOOG", "0001652044", "var(--color-blue)"),
    "Amazon": ("AMZN", "0001018724", "var(--color-amber)"),
    "Meta": ("META", "0001326801", "#70548c"),
    "Microsoft": ("MSFT", "0000789019", "var(--color-phosphor)"),
    "Oracle": ("ORCL", "0001341439", "var(--color-oxide)"),
}
TAGS = [
    "ProceedsFromIssuanceOfLongTermDebt",
    "ProceedsFromIssuanceOfSeniorLongTermDebt",
    "ProceedsFromDebtMaturingInMoreThanThreeMonths",
    "ProceedsFromDebtNetOfIssuanceCosts",
    "ProceedsFromIssuanceOfDebt",
]
SEC_COMPANY_FACTS_URL = "https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json"
SEC_USER_AGENT = os.environ.get("SEC_USER_AGENT", "DV2026-GrizzlyBears Data Visualization Project")


def load_company_facts(ticker, cik, cache_dir):
    cache_path = cache_dir / f"{ticker}.json"
    if cache_path.exists():
        return json.loads(cache_path.read_text(encoding="utf-8"))

    url = SEC_COMPANY_FACTS_URL.format(cik=cik)
    request = urllib.request.Request(
        url,
        headers={"User-Agent": SEC_USER_AGENT, "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.load(response)

    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"Fetched {ticker} company facts from EDGAR and cached them at {cache_path}")
    return payload


def days(start, end):
    return (date.fromisoformat(end) - date.fromisoformat(start)).days


def quarterly_debt(facts):
    """Return {period_end: (value, tag)} by differencing year-to-date values."""
    result = {}
    for tag in TAGS:
        entries = facts.get(tag, {}).get("units", {}).get("USD", [])
        periods = {}  # (start, end) -> value; later filings overwrite
        for entry in sorted(entries, key=lambda item: (item["filed"], item.get("accn", ""))):
            if entry["form"].startswith(("10-K", "10-Q")) and "start" in entry:
                periods[(entry["start"], entry["end"])] = entry["val"]

        for start in sorted({start for start, _ in periods}):
            previous_end, previous_value = start, 0
            for end in sorted(end for period_start, end in periods if period_start == start):
                value = periods[(start, end)]
                step = days(previous_end, end)
                # Keep only steps of about one quarter; otherwise data is missing.
                # When the first report of a fiscal year arrives later than Q1,
                # earlier quarters are assumed to be zero (as in issue #55).
                first_late = previous_end == start and 105 < step < 300
                if 75 <= step <= 105 or first_late:
                    label = tag + (" (earlier quarters assumed 0)" if first_late else "")
                    result.setdefault(end, (value - previous_value, label))
                previous_end, previous_value = end, value
    return result


def main():
    capex_data_dir = Path("data/capex")
    rows = []
    for company, (ticker, cik, _) in COMPANIES.items():
        facts = load_company_facts(ticker, cik, capex_data_dir)["facts"]["us-gaap"]
        for end, (value, tag) in quarterly_debt(facts).items():
            rows.append(
                {
                    "company": company,
                    "quarter": str(pd.Period(end, freq="Q-DEC")),
                    "periodEnd": end,
                    "usdBillions": value / 1e9,
                    "tag": tag,
                }
            )

    if not rows:
        raise ValueError("No debt issuance facts found.")

    detail = pd.DataFrame(rows)
    table = detail.pivot_table(
        index="quarter",
        columns="company",
        values="usdBillions",
        aggfunc=lambda values: values.sum(min_count=1),
    ).reindex(index=[str(quarter) for quarter in QUARTERS], columns=list(COMPANIES))
    table = table.fillna(0)

    records = [
        {
            "quarter": quarter,
            "values": {
                company: round(float(table.loc[quarter, company]), 6)
                for company in COMPANIES
            },
            "totalUsdBillions": round(float(table.loc[quarter].sum()), 6),
        }
        for quarter in table.index
    ]

    output = {
        "title": "Hyperscalers turn to bond markets",
        "unit": "USD billions",
        "startQuarter": FIRST_QUARTER,
        "endQuarter": LAST_QUARTER,
        "companies": [
            {"id": company, "name": company, "color": color}
            for company, (_, _, color) in COMPANIES.items()
        ],
        "quarters": records,
        "note": (
            "Gross debt issuance from SEC 10-Q and 10-K filings (XBRL Company Facts), "
            "grouped by the calendar quarter containing each period end. Companies report "
            "debt proceeds under different XBRL tags, selected in priority order. Missing "
            "quarters are treated as zero."
        ),
    }

    destination = Path("src/data/bond-issuance.json")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(
        json.dumps(output, ensure_ascii=False, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(records)} quarters to {destination}")


if __name__ == "__main__":
    main()
