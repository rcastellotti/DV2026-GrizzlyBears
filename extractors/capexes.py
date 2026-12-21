"""Export quarterly hyperscaler capex to ``src/data/quarterly-capex.json``.

Combined capital spending for Microsoft (MSFT), Alphabet (GOOG), Amazon (AMZN),
Meta (META), and Oracle (ORCL), in billions of US dollars.

The measure is cash paid for property and equipment, generally before asset-sale
proceeds. The script recovers standalone quarters from fiscal year-to-date cash
flows and groups them by the calendar quarter containing each fiscal quarter-end.
Oracle's fiscal quarters end in February, May, August, and November, so its
reporting periods are offset by a month. The total is null unless all five
companies have reported.

Data comes from the SEC EDGAR Company Facts API, cached in ``data/capex/``. If a
company's cached file is present it is used as-is; otherwise the script fetches
it from EDGAR and writes the cache file. Set ``SEC_USER_AGENT`` to override the
default User-Agent sent to EDGAR. For Amazon 2017 Q2, the API lacks a standalone
or six-month purchases value, so the script uses the $2.501 billion reported on
the net purchases line in Amazon's original 10-Q if the API still has a gap.

For each XBRL tag and reporting period, the most recently filed value is used.
The previous fiscal quarter's year-to-date value is subtracted from the current
one when both share the same fiscal-year start. The first quarter already covers
three months. The fourth quarter is the annual value minus the nine-month value.
A directly reported three-month fact also works when a cumulative pair is
unavailable.

Run from the repository root.
"""

import json
import os
import urllib.request
from pathlib import Path

import pandas as pd

COMPANIES = {
    "MSFT": "0000789019",
    "GOOG": "0001652044",
    "AMZN": "0001018724",
    "META": "0001326801",
    "ORCL": "0001341439",
}
PPE = "PaymentsToAcquirePropertyPlantAndEquipment"
PRODUCTIVE_ASSETS = "PaymentsToAcquireProductiveAssets"
QUARTERS = pd.period_range("2016Q1", "2026Q4", freq="Q-DEC")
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


# Read the cached SEC Company Facts inputs, fetching any missing files from EDGAR.
capex_data_dir = Path("data/capex")
company_facts = {
    ticker: load_company_facts(ticker, cik, capex_data_dir)["facts"]["us-gaap"]
    for ticker, cik in COMPANIES.items()
}


def quarterly_capex(concept):
    rows = [
        fact for fact in concept.get("units", {}).get("USD", [])
        if fact.get("start") and fact["form"] in {"10-Q", "10-K", "10-Q/A", "10-K/A"}
    ]
    if not rows:
        return pd.Series(dtype="float64")

    facts = pd.DataFrame(rows)
    facts[["start", "end"]] = facts[["start", "end"]].apply(pd.to_datetime)
    facts = facts.sort_values(["filed", "accn"]).drop_duplicates(["start", "end"], keep="last")
    facts["days"] = (facts["end"] - facts["start"]).dt.days + 1
    direct = facts.loc[facts["days"].between(75, 105)].set_index("end")["val"]
    if direct.index.has_duplicates:
        raise ValueError("Multiple three-month facts share a quarter-end.")

    fiscal_ytd = facts.loc[facts["days"].between(75, 380)].sort_values(["start", "end"]).copy()
    by_year = fiscal_ytd.groupby("start")
    prior_end = by_year["end"].shift()
    prior_value = by_year["val"].shift()
    consecutive = (fiscal_ytd["end"] - prior_end).dt.days.between(75, 105)
    differences = fiscal_ytd.loc[consecutive].assign(
        quarterly=fiscal_ytd["val"] - prior_value
    ).set_index("end")["quarterly"]
    if differences.index.has_duplicates:
        raise ValueError("Multiple cumulative series share a quarter-end.")

    return differences.combine_first(direct).sort_index()


by_company = {}
for ticker, facts in company_facts.items():
    tags = (PRODUCTIVE_ASSETS, PPE) if ticker == "AMZN" else (PPE,)
    values = pd.Series(dtype="float64")
    for tag in tags:
        values = values.combine_first(quarterly_capex(facts.get(tag, {})))
    if values.empty:
        raise ValueError(f"No comparable capex facts for {ticker}.")

    values.index = pd.DatetimeIndex(values.index).to_period("Q-DEC")
    if values.index.has_duplicates:
        raise ValueError(f"Multiple fiscal quarter-ends in one calendar quarter for {ticker}.")
    by_company[ticker] = values.reindex(QUARTERS)

amazon_q2_2017 = pd.Period("2017Q2", freq="Q-DEC")
if pd.isna(by_company["AMZN"].loc[amazon_q2_2017]):
    # Amazon's 2017 Q2 10-Q reports $2,501 million in net purchases.
    by_company["AMZN"].loc[amazon_q2_2017] = 2_501_000_000

capex_billions = pd.DataFrame(by_company) / 1e9
capex_billions.index.name = "Calendar quarter"
capex_billions["Total"] = capex_billions.sum(axis=1, min_count=len(COMPANIES))
cwd = Path.cwd()
export_path = cwd / "src/data/quarterly-capex.json"
export_path.parent.mkdir(parents=True, exist_ok=True)
records = [
    {"quarter": str(quarter), "totalUsdBillions": None if pd.isna(value) else round(float(value), 6)}
    for quarter, value in capex_billions["Total"].items()
]
export_path.write_text(json.dumps(records, indent=2, allow_nan=False) + "\n", encoding="utf-8")
print(f"Wrote {len(records)} quarters to {export_path.relative_to(cwd)}")
