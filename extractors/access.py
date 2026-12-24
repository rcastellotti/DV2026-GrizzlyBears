"""Export the datasets of the Access chapter to ``src/data``.

Reads the snapshots in ``data/access`` (retrieved 2026-12-23) and writes:

- ``eci-models.json``: scores of every model anyone can buy or download (Epoch AI),
  for the charts on paid and free AI and on regions.
- ``invitation-head-start.json``: for each invitation-only model on Epoch's
  cyber index, the first public and the first open-weight model that scored at
  least as high.
- ``weights-vs-hardware.json``: memory needed by the open-weight models of 2026
  and memory of the PCs in Valve's Steam survey.
- ``subscription-affordability.json``: median income per person in current US
  dollars, to compare with a 20 USD monthly plan, and whether Anthropic and
  OpenAI serve the country.
- ``language-tokens.json``: tokens needed for the same text in 22 languages
  (counted by ``extractors/access_tokens.py``).
- ``ai-use-world.json``: generative AI use by country (Microsoft's estimates,
  as republished by Our World in Data).
- ``europe-countries.geo.json``: detailed borders for the zoom on Europe.
- ``ai-use-italy.json``: generative AI use by education and age (Eurostat).
- ``eu-cloud-market.json``: who sells cloud computing in Europe, and the size of
  the market by year. The yearly values were read off Synergy's chart.
- ``internal-models.json``: Anthropic's numbered internal models, and which of
  them became public.
- ``ai-research-share.json``: how much of Anthropic's research work AI leads.
- ``claude-progress.json``: scores of Claude models, internal ones included, with
  a two-slope line fitted by least squares and the old slope carried on.
- ``price-vs-ability.json``: ability score and price of the models of 2026 that
  their own maker sells, and how many pages one dollar pays for.
- ``universities.json``: who makes notable models and small ones, who owns the computers, and
  which universities build models together with companies.

Run from the repository root.
"""

import csv
import json
import random
import re
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "access"
DESTINATION = ROOT / "src" / "data"

SNAPSHOT = "2026-12-23"
CYBER_CUTOFF = "2026-10-08"
START = "2024-01-01"
PROGRESS_START = "2024-02-01"  # Claude 3, where METR's comparison starts
PROGRESS_BREAK = "2025-10-01"
# Cheaper tiers that companies sell below their main models. Sizes are not public.
SMALL_PAID = re.compile(
    r"\b(Sonnet|Haiku|Instant|Terra|Luna|mini|nano|Flash|Lite|Hydrogen|Helium|Ember|Fast)\b", re.I
)
# On sale according to Google's own model page, "Unknown" in Epoch's file.
ON_SALE = {"Gemini Helium"}
LOWEST_ECI = 110  # Where the axis of the charts starts
LAPTOP_PARAMETERS = 40e9  # Epoch's cut-off for laptop-sized models
BYTES_PER_PARAMETER = 0.5  # 4-bit weights
PLAN_USD_PER_MONTH = 20
WORDS_PER_TOKEN = 0.75  # OpenAI's rule of thumb for English
WORDS_PER_PAGE = 500
OLDEST_SURVEY = 2015
OLDEST_PRICES = 2023
# Old units per new unit, where the purchasing-power rate is still in old money.
REDENOMINATED = {"BLR": 10_000, "HRV": 7.5345, "MRT": 10, "SLE": 1_000}
PUBLIC = {"API access", "Hosted access (no API)"}

# World Bank economy name -> name used on the labs' lists, where they differ.
ALIASES = {
    "Bahamas, The": "Bahamas",
    "Brunei Darussalam": "Brunei",
    "Congo, Dem. Rep.": "Congo (DRC)",
    "Congo, Rep.": "Congo (Brazzaville)",
    "Cote d'Ivoire": "Côte d'Ivoire",
    "Czechia": "Czechia (Czech Republic)",
    "Egypt, Arab Rep.": "Egypt",
    "Gambia, The": "Gambia",
    "Korea, Rep.": "South Korea",
    "Kyrgyz Republic": "Kyrgyzstan",
    "Lao PDR": "Laos",
    "Micronesia, Fed. Sts.": "Micronesia",
    "Naoero": "Nauru",
    "Slovak Republic": "Slovakia",
    "Somalia, Fed. Rep.": "Somalia",
    "St. Kitts and Nevis": "Saint Kitts and Nevis",
    "St. Lucia": "Saint Lucia",
    "St. Vincent and the Grenadines": "Saint Vincent and the Grenadines",
    "Turkiye": "Turkey",
    "United States": "United States of America",
    "Viet Nam": "Vietnam",
    "West Bank and Gaza": "Palestine",
    "Yemen, Rep.": "Yemen",
}
# Dependencies of listed countries. Anthropic's policy covers them explicitly.
TERRITORIES = {
    "American Samoa", "Aruba", "Bermuda", "British Virgin Islands", "Cayman Islands",
    "Channel Islands", "Curacao", "Faroe Islands", "French Polynesia", "Gibraltar",
    "Greenland", "Guam", "Isle of Man", "New Caledonia", "Northern Mariana Islands",
    "Puerto Rico (US)", "Sint Maarten (Dutch part)", "St. Martin (French part)",
    "Turks and Caicos Islands", "Virgin Islands (U.S.)",
}  # fmt: skip
# Economies we expect to find on neither list. Anything else unmatched is an error.
NOT_LISTED = {
    "Belarus", "China", "Cuba", "Hong Kong SAR, China", "Iran, Islamic Rep.",
    "Korea, Dem. People's Rep.", "Kosovo", "Macao SAR, China", "Russian Federation",
    "Syrian Arab Republic", "Venezuela, RB",
}  # fmt: skip
SHORT_NAMES = {
    "Hong Kong SAR, China": "Hong Kong",
    "Iran, Islamic Rep.": "Iran",
    "Korea, Dem. People's Rep.": "North Korea",
    "Macao SAR, China": "Macao",
    "Russian Federation": "Russia",
    "Syrian Arab Republic": "Syria",
    "Venezuela, RB": "Venezuela",
    "United States": "United States",
    "Czechia": "Czechia",
    "Korea, Rep.": "South Korea",
    "Congo, Dem. Rep.": "DR Congo",
    "Congo, Rep.": "Congo",
}


def read(name):
    with (SOURCE / name).open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def write(name, payload):
    path = DESTINATION / name
    path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {path.relative_to(ROOT)}")


def days_between(start, end):
    return (date.fromisoformat(end) - date.fromisoformat(start)).days


def load_eci():
    parameters = {
        row["Model"]: float(row["Parameters"]) for row in read("epoch-model-parameters.csv")
    }
    models = []
    for row in read("epoch-eci-scores.csv"):
        if not row["date"]:
            continue
        models.append(
            {
                "model": row["Display name"] or row["Model"],
                "organization": row["Organization"],
                "country": row["Country (of organization)"],
                "date": row["date"],
                "eci": float(row["eci"]),
                "low": float(row["eci_ci_low"]) if row["eci_ci_low"] else None,
                "high": float(row["eci_ci_high"]) if row["eci_ci_high"] else None,
                "access": row["Model accessibility"],
                "open": row["Accessibility group"] == "Open weights",
                "parameters": parameters.get(row["Model"]),
            }
        )
    return models


def records(models):
    """Models that scored higher than everything released before them."""
    best, output = float("-inf"), []
    for model in sorted(models, key=lambda m: (m["date"], -m["eci"])):
        if model["eci"] > best:
            best = model["eci"]
            output.append(model)
    return output


def point(model):
    keys = ("model", "organization", "date", "eci", "low", "high")
    return {key: model[key] for key in keys}


def eci_models(models):
    """Every model that anyone can buy or download and that scores at least LOWEST_ECI.

    The charts work out the best model so far themselves, because readers can hide companies.
    """
    rows = []
    for m in models:
        paid = m["access"] in PUBLIC or m["model"] in ON_SALE
        if not (paid or m["open"]) or m["eci"] < LOWEST_ECI:
            continue
        small = (
            (m["parameters"] or 1e15) < LAPTOP_PARAMETERS
            if m["open"]
            else bool(SMALL_PAID.search(m["model"]))
        )
        rows.append(point(m) | {"paid": not m["open"], "small": small})
    return {
        "startDate": START,
        "endDate": SNAPSHOT,
        "models": sorted(rows, key=lambda m: (m["date"], -m["eci"])),
        "invitation": [point(m) for m in models if m["access"] == "Limited access"],
    }


def invitation_head_start():
    models = [
        {
            "model": row["Model"].replace(" (April)", ""),
            "organization": row["Organization"],
            "date": row["Release date"],
            "score": float(row["Cyber ECI"]),
            "low": float(row["Cyber ECI 90% interval (low)"]),
            "high": float(row["Cyber ECI 90% interval (high)"]),
            "access": row["Model accessibility"],
            "open": row["Weights"] == "Open weights",
        }
        for row in read("epoch-cyber-eci.csv")
    ]

    def first_match(candidates, score):
        matches = [m for m in candidates if m["score"] >= score]
        if not matches:
            return None
        match = min(matches, key=lambda m: (m["date"], -m["score"]))
        return {key: match[key] for key in ("model", "organization", "date", "score")}

    public = [m for m in models if m["access"] in PUBLIC]
    open_weights = [m for m in models if m["open"]]
    rows = []
    for model in sorted(models, key=lambda m: m["date"]):
        if model["access"] != "Limited access":
            continue
        match = first_match(public, model["score"])
        rows.append(
            {
                **{k: model[k] for k in ("model", "organization", "date", "score", "low", "high")},
                "public": match,
                "open": first_match(open_weights, model["score"]),
                "headStartDays": max(0, days_between(model["date"], match["date"]))
                if match
                else None,
            }
        )
    return {"cutoff": CYBER_CUTOFF, "rows": rows}


def weights_vs_hardware(models):
    rows = [
        {
            "model": m["model"],
            "organization": m["organization"],
            "date": m["date"],
            "eci": m["eci"],
            "parametersBillion": round(m["parameters"] / 1e9, 1),
            "memoryGb": round(m["parameters"] * BYTES_PER_PARAMETER / 1e9, 1),
        }
        for m in models
        if m["open"]
        and m["parameters"]
        and m["date"] >= "2026-01-01"
        # Compressed re-releases of a model that is already in the list.
        and not m["model"].endswith((" INT4", " QAT"))
    ]
    survey = read("steam-vram-2026-11.csv")
    public = records([m for m in models if m["access"] in PUBLIC])[-1]
    return {
        "models": sorted(rows, key=lambda row: -row["eci"]),
        "bestPublic": point(public),
        "steam": {
            "month": "2026-11",
            "bins": [
                {"gb": int(row["vram_gb"]), "share": float(row["share_percent"])}
                for row in survey
                if row["vram_gb"] != "Other"
            ],
            "otherShare": next(
                float(row["share_percent"]) for row in survey if row["vram_gb"] == "Other"
            ),
        },
    }


def median_monthly_income():
    """Income of the person in the middle, in current US dollars a month.

    The World Bank's Poverty and Inequality Platform gives the median per person
    per day in 2021 purchasing-power dollars. The plan is paid in market dollars,
    so we go back to local money (times the 2021 PPP), bring it to the latest
    prices with the consumer price index, and divide by that year's exchange
    rate. Real income stays as it was in the survey.
    """
    medians = {}
    for r in read("worldbank-median-income.csv"):
        if not r["price_year"] or int(r["price_year"]) < OLDEST_PRICES:
            continue
        if float(r["survey_year"]) < OLDEST_SURVEY:
            continue
        local = float(r["median_ppp2021_per_day"]) * float(r["ppp2021"])
        local *= float(r["cpi_price_year"]) / float(r["cpi_2021"])
        local /= REDENOMINATED.get(r["iso3"], 1)
        medians[r["iso3"]] = {
            "monthly": local / float(r["exchange_rate_price_year"]) * 365 / 12,
            "measure": r["welfare_type"],
            "surveyYear": int(float(r["survey_year"])),
            "priceYear": int(r["price_year"]),
        }
    return medians


def subscription_affordability():
    medians = median_monthly_income()
    listed = json.loads((SOURCE / "supported-regions.json").read_text(encoding="utf-8"))
    economies, no_income, seen = [], [], {"anthropic": set(), "openai": set()}
    for row in read("worldbank-population-gni.csv"):
        name = row["economy"]
        lab_name = ALIASES.get(name, name)
        served = {}
        for lab in ("anthropic", "openai"):
            on_list = lab_name in listed[lab]
            if on_list:
                seen[lab].add(lab_name)
            served[lab] = on_list or name in TERRITORIES
        if not any(served.values()) and name not in NOT_LISTED:
            raise ValueError(f"{name} is on neither list: check ALIASES.")
        economy = {
            "iso3": row["iso3"],
            "name": SHORT_NAMES.get(name, name if name in TERRITORIES else lab_name),
            "region": row["region"],
            "population": int(row["population_2025"]),
            "served": "both" if all(served.values()) else "one" if any(served.values()) else "none",
        }
        median = medians.get(row["iso3"])
        # A median above the average income means that the official exchange rate
        # is not the one people get, as in Burundi.
        average = float(row["gni_per_capita_usd"] or "inf") / 12
        if not median or median["monthly"] > average:
            no_income.append(economy)
            continue
        economy.update(median, monthly=round(median["monthly"], 1))
        economies.append(economy)
    for lab, names in seen.items():
        missing = set(listed[lab]) - names - {"Taiwan", "Vatican City"}
        if missing:
            raise ValueError(f"Listed by {lab} but not matched: {sorted(missing)}")

    everyone = economies + no_income
    total = sum(e["population"] for e in everyone)
    with_income = sum(e["population"] for e in economies)
    economies.sort(key=lambda e: -e["monthly"])
    return {
        "planUsdPerMonth": PLAN_USD_PER_MONTH,
        "population": total,
        "populationWithIncome": with_income,
        "populationByService": {
            key: sum(e["population"] for e in everyone if e["served"] == key)
            for key in ("both", "one", "none")
        },
        "withoutIncome": sorted(e["name"] for e in no_income),
        "economies": economies,
    }


def language_tokens():
    rows = json.loads((SOURCE / "udhr-token-counts.json").read_text(encoding="utf-8"))
    english = next(row for row in rows if row["language"] == "English")
    for row in rows:
        row["ratio"] = {
            key: round(row["declarationTokens"][key] / english["declarationTokens"][key], 2)
            for key in ("openai", "mistral")
        }
    return {"languages": sorted(rows, key=lambda row: row["ratio"]["openai"])}


# Countries drawn on the zoom, by their name in world-atlas.
EUROPE = {
    "Albania", "Algeria", "Armenia", "Austria", "Azerbaijan", "Belarus", "Belgium",
    "Bosnia and Herz.", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Egypt",
    "Estonia", "Faeroe Is.", "Finland", "France", "Georgia", "Germany", "Greece", "Hungary",
    "Iceland", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jordan", "Kosovo", "Latvia",
    "Lebanon", "Libya", "Lithuania", "Luxembourg", "Macedonia", "Malta", "Moldova",
    "Montenegro", "Morocco", "N. Cyprus", "Netherlands", "Norway", "Palestine", "Poland",
    "Portugal", "Romania", "Russia", "Saudi Arabia", "Serbia", "Slovakia", "Slovenia", "Spain",
    "Sweden", "Switzerland", "Syria", "Tunisia", "Turkey", "Ukraine", "United Kingdom",
}  # fmt: skip


def ai_use_italy():
    table = {
        (row["geo"], row["group"]): float(row["percent"])
        for row in read("eurostat-ai-use.csv")
        if row["year"] == "2026"
    }
    groups = ("Y25_64HI", "Y25_64ME", "Y25_64LO", "Y16_24", "Y65_74")
    return {
        "year": 2026,
        "groups": {
            group: {"italy": table["IT", group], "eu": table["EU27_2020", group]}
            for group in groups
        },
    }


def ai_use_world():
    period = "2026-03-31"
    rows = [row for row in read("microsoft-ai-use.csv") if row["period_end"] == period]
    return {
        "periodEnd": period,
        "world": next(float(r["percent"]) for r in rows if r["iso3"] == "OWID_WRL"),
        "countries": [
            {"iso3": r["iso3"], "name": r["country"], "percent": float(r["percent"])}
            for r in sorted(rows, key=lambda r: -float(r["percent"]))
            if r["iso3"] != "OWID_WRL"
        ],
    }


def europe_borders():
    """Decode the TopoJSON arcs of the countries around Europe into GeoJSON."""
    topology = json.loads(
        (SOURCE / "world-atlas-countries-50m.json").read_text(encoding="utf-8")
    )
    scale, shift = topology["transform"]["scale"], topology["transform"]["translate"]
    arcs = []
    for arc in topology["arcs"]:
        x = y = 0
        points = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            points.append([round(x * scale[0] + shift[0], 3), round(y * scale[1] + shift[1], 3)])
        arcs.append(points)

    def ring(indexes):
        points = []
        for index in indexes:
            part = arcs[index] if index >= 0 else arcs[~index][::-1]
            points.extend(part[1:] if points else part)
        return points

    def in_view(polygon):
        return any(-26 < x < 50 and 32 < y < 72 for x, y in polygon[0])

    world = json.loads((DESTINATION / "world-countries.geo.json").read_text(encoding="utf-8"))
    iso3 = {f["properties"]["name"]: f["properties"]["iso3"] for f in world["features"]}
    iso3 |= {"Malta": "MLT", "Faeroe Is.": "FRO"}  # Too small for the world map.
    missing = set(EUROPE)
    features = []
    for shape in topology["objects"]["countries"]["geometries"]:
        name = shape["properties"]["name"]
        if name not in EUROPE:
            continue
        missing.discard(name)
        polygons = shape["arcs"] if shape["type"] == "MultiPolygon" else [shape["arcs"]]
        polygons = [[ring(indexes) for indexes in polygon] for polygon in polygons]
        # Leaves out French Guiana, Svalbard, Siberian islands and so on.
        polygons = [polygon for polygon in polygons if in_view(polygon)]
        features.append(
            {
                "type": "Feature",
                "properties": {"iso3": iso3[name], "name": name},
                "geometry": {"type": "MultiPolygon", "coordinates": polygons},
            }
        )
    if missing:
        raise ValueError(f"Not found in world-atlas: {missing}")
    return {"type": "FeatureCollection", "features": features}


UNIVERSITY = re.compile(
    r"\b(Universit|College|Institute of Technology|Politec|Polytech|Ecole|École|ETH Zurich"
    r"|Technion|UT Austin|Texas A&M|Institute of Science and Tech|Sapienza)",
)
ITALIAN = re.compile(r"Ital|Rom[ae]\b|Milan|Bologna|Torino|Turin|Pisa|Padova|Padua|Trento|Genoa|Siena")


def price_vs_ability(models):
    """What the maker of each model charges for text that the model writes.

    ``model-prices.csv`` holds the standard price of the maker's own service, before
    temporary discounts, without the faster and slower tiers. Prices are from OpenRouter,
    apart from DeepSeek V4.1 Flash, which is from DeepSeek's price page.
    """
    scores = {m["model"]: m for m in models}
    rows = []
    for r in read("model-prices.csv"):
        price = float(r["output_usd_per_million_tokens"])
        rows.append(
            point(scores[r["model"]])
            | {
                "paid": not scores[r["model"]]["open"],
                "input": float(r["input_usd_per_million_tokens"]),
                "output": price,
                "pages": round(1e6 / price * WORDS_PER_TOKEN / WORDS_PER_PAGE),
            }
        )
    return sorted(rows, key=lambda m: -m["eci"])


def split(text):
    return [part.strip() for part in text.split(",") if part.strip()]


def university(name):
    """One name per university, or None when the organization is not one."""
    if "Harvard" in name:
        return "Harvard University"
    if "Lausanne" in name:
        return "EPFL"
    return re.sub(r"\s*\([^)]*\)", "", name) if UNIVERSITY.search(name) else None


def makers_by_year(rows):
    """Models per year made by universities alone, together with others, or without them."""
    years = defaultdict(Counter)
    for row in rows:
        kinds = set(split(row["Organization categorization"]))
        kind = (
            "alone" if kinds == {"Academia"} else "together" if "Academia" in kinds else "without"
        )
        years[int(row["Publication date"][:4])][kind if kinds else "unknown"] += 1
    return [
        {"year": year, **{k: years[year][k] for k in ("alone", "together", "without", "unknown")}}
        for year in sorted(years)
    ]


def universities():

    joint = [
        {name for name in map(university, split(row["Organization"])) if name}
        for row in read("epoch-all-models.csv")
        if {"Industry", "Academia"} <= set(split(row["Organization categorization"]))
    ]
    counts = Counter(name for names in joint for name in names)
    ranked = [
        {"name": name, "models": n, "rank": 1 + sum(other > n for other in counts.values())}
        for name, n in counts.most_common()
    ]
    top = {row["name"] for row in ranked[:10]}

    centers = read("epoch-data-centers.csv")
    clusters = read("epoch-gpu-clusters.csv")

    def chips(rows, name, column):
        return round(float(next(row for row in rows if row["Name"] == name)[column]))

    return {
        "years": makers_by_year(read("epoch-notable-models.csv")),
        # Fewer than LAPTOP_PARAMETERS parameters, among the models that publish their size.
        "smallYears": makers_by_year(read("epoch-small-models.csv")),
        "joint": {
            "models": len(joint),
            "universities": len(counts),
            "once": sum(n == 1 for n in counts.values()),
            "topTenModels": sum(bool(names & top) for names in joint),
            "italianModels": sum(any(ITALIAN.search(name) for name in names) for names in joint),
            "ranked": ranked[:30],
        },
        "computers": {
            "colossus": chips(centers, "Colossus 2", "Current H100 equivalents"),
            "mistral": chips(centers, "Mistral Bruyères-le-Châtel", "Current H100 equivalents"),
            "alps": chips(clusters, "Alps Supercomputer Phase 2", "H100 equivalents"),
            "isambard": chips(
                clusters, "University of Bristol Isambard-AI", "H100 equivalents"
            ),
            "princeton": chips(clusters, "Princeton Della Phase 2", "H100 equivalents"),
        },
    }


def eu_cloud_market():
    rows = read("eu-cloud-market-2024.csv")
    return {
        "year": 2024,
        "shares": [{"name": r["provider"], "percent": int(r["share_percent"])} for r in rows],
        "years": [
            {
                "year": int(r["year"]),
                "market": float(r["market_eur_billion"]),
                "european": round(
                    float(r["market_eur_billion"]) * float(r["european_share_percent"]) / 100, 1
                ),
            }
            for r in read("eu-cloud-market-by-year.csv")
        ],
    }


def internal_models():
    return [
        {
            "number": int(r["number"]),
            "releasedAs": r["released_as"] or None,
            "releasedOn": r["released_on"] or None,
        }
        for r in read("anthropic-internal-models.csv")
    ]


def ai_research_share():
    rows = read("anthropic-automation.csv")

    def series(measure):
        return [
            {"date": r["date"], "percent": float(r["percent"])}
            for r in rows
            if r["measure"] == measure
        ]

    # Daily values read off Anthropic's chart. They jump at weekends, so the page
    # shows monthly means.
    daily = read("anthropic-code-share-daily.csv")

    def monthly_mean(month):
        values = [float(r["percent"]) for r in daily if r["date"].startswith(month)]
        return sum(values) / len(values)

    return {
        "research": series("research work led by AI"),
        "code": [
            {"date": month, "percent": round(monthly_mean(month))}
            for month in ("2026-02", "2026-08", "2026-11")
        ],
        "tasks": [
            {"task": r["measure"].removeprefix("task: "), "percent": float(r["percent"])}
            for r in rows
            if r["measure"].startswith("task: ")
        ],
    }


def least_squares(rows, targets):
    """Solve the normal equations by Gauss-Jordan elimination."""
    size = len(rows[0])
    table = [
        [sum(r[i] * r[j] for r in rows) for j in range(size)]
        + [sum(r[i] * t for r, t in zip(rows, targets))]
        for i in range(size)
    ]
    for i in range(size):
        pivot = max(range(i, size), key=lambda k: abs(table[k][i]))
        table[i], table[pivot] = table[pivot], table[i]
        for k in range(size):
            if k != i:
                factor = table[k][i] / table[i][i]
                table[k] = [a - factor * b for a, b in zip(table[k], table[i])]
    return [table[i][size] / table[i][i] for i in range(size)]


def two_slope_fit(points):
    """Least-squares line with one change of slope at PROGRESS_BREAK.

    Returns the level at the break and the slopes per year before and after it.
    """
    rows = [(1, years_from_break(p["date"]), max(0, years_from_break(p["date"]))) for p in points]
    level, before, change = least_squares(rows, [p["eci"] for p in points])
    return level, before, before + change


def years_from_break(day):
    return (date.fromisoformat(day) - date.fromisoformat(PROGRESS_BREAK)).days / 365.25


def claude_progress(models):
    """Anthropic's own index, internal models included, and an outside check.

    The scores were read off figure 2.1.1.A of Anthropic's risk update of 10
    December 2026. That index is not comparable with Epoch's, so Epoch's scores
    of the models on sale only give a second estimate of the change of slope.
    The break date is the one METR and Anthropic use, not chosen by us.
    """
    internal = [
        {
            "model": r["model"],
            "date": r["internal_release"],
            "eci": float(r["score"]),
            "released": r["released"] == "yes",
        }
        for r in read("anthropic-eci-models.csv")
    ]
    level, before, after = two_slope_fit(records(internal))
    first, last = internal[0]["date"], internal[-1]["date"]

    def at(day, slope):
        return {"date": day, "eci": round(level + slope * years_from_break(day), 2)}

    public = records(
        [
            m
            for m in models
            if m["organization"] == "Anthropic"
            and m["access"] in PUBLIC
            and m["date"] >= PROGRESS_START
        ]
    )
    _, public_before, public_after = two_slope_fit(public)
    # Bootstrap over the models, skipping draws that cannot fix both slopes.
    draw = random.Random(1)
    ratios = []
    while len(ratios) < 4000:
        sample = draw.choices(public, k=len(public))
        if len({m["date"] for m in sample if m["date"] < PROGRESS_BREAK}) < 2:
            continue
        if not any(m["date"] > PROGRESS_BREAK for m in sample):
            continue
        _, slow, fast = two_slope_fit(sample)
        ratios.append(fast / slow)
    ratios.sort()
    return {
        "models": internal,
        "before": round(before, 1),
        "after": round(after, 1),
        "line": [at(first, before), at(PROGRESS_BREAK, before), at(last, after)],
        "oldPace": [at(PROGRESS_BREAK, before), at(last, before)],
        "public": {
            "before": round(public_before, 1),
            "after": round(public_after, 1),
            "ratio": round(public_after / public_before, 1),
            "low": round(ratios[100], 1),
            "high": round(ratios[3899], 1),
        },
    }


def main():
    models = load_eci()
    write("eci-models.json", eci_models(models))
    write("invitation-head-start.json", invitation_head_start())
    write("weights-vs-hardware.json", weights_vs_hardware(models))
    write("subscription-affordability.json", subscription_affordability())
    write("language-tokens.json", language_tokens())
    write("ai-use-italy.json", ai_use_italy())
    write("ai-use-world.json", ai_use_world())
    write("eu-cloud-market.json", eu_cloud_market())
    write("internal-models.json", internal_models())
    write("ai-research-share.json", ai_research_share())
    write("claude-progress.json", claude_progress(models))
    write("price-vs-ability.json", price_vs_ability(models))
    write("universities.json", universities())
    borders = DESTINATION / "europe-countries.geo.json"
    borders.write_text(json.dumps(europe_borders(), ensure_ascii=False, separators=(",", ":")))
    print(f"Wrote {borders.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
