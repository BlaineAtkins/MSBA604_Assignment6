**[View the live dashboard](https://blaineatkins.github.io/MSBA604_Assignment6/)**

# 2024 Car Crashes Dashboard

An interactive, browser-based dashboard built with Malloy and malloyyo. It runs entirely in the browser using DuckDB-WASM, with no server behind it.

DISCLAIMER: This readme was largely written with AI, each part filled in and updated at different points as I worked through parts of the assignment. The whole readme was reviewed by me at the end, with some parts manually updated and edited.

## Dataset

- **Name:** 2024 Car Crashes (`vehicle-24.parquet`)
- **Source link:** https://huggingface.co/datasets/blainegatkins/2024CarCrashes/resolve/main/vehicle-24.parquet
- **Original source:** https://www.nhtsa.gov/file-downloads?p=nhtsa/downloads/FARS/
- **What one row means:** One Row = One Crash
- **Model file:** `crashesModel.malloy` (source `crashes`)

## Data hosting: Option B (query it where it lives)

The Parquet file stays online on Hugging Face and is not copied into `docs/`. The model reads it directly:

```
duckdb.table('https://huggingface.co/datasets/blainegatkins/2024CarCrashes/resolve/main/vehicle-24.parquet')
```

**Why I chose Option B:**

- The Parquet file is small, so querying it over the network is fast enough.
- It is already hosted online (my Hugging Face dataset from the Cloud Data assignment), so there is no second copy to keep in sync.
- It keeps the model consistent with how it was built in earlier assignments, which already read the data from this URL. No changes to `crashesModel.malloy` are needed.

## Menus (givens)

Each menu is a Malloy given in `crashesModel.malloy`. The three text menus are filled by a suggest query that also respects the other menus, so picking a state narrows the vehicle make list, and so on (the bonus).

| Menu | Given | Type | Question it helps answer |
|---|---|---|---|
| State | `STATE` | Dropdown (suggest query: `state_suggest`) | How do crashes in one state compare with the whole country? |
| Vehicle make | `MAKES` | Multi-select (suggest query: `make_suggest`) | Do certain makes show different crash patterns, speeds or occupancy, and how do two or more makes compare? |
| Day of week | `DAY_NAMES` | Multi-select (suggest query: `day_suggest`) | Do crashes differ on weekends or weekdays, or on particular days? |
| Number of occupants | `OCC_RANGE` | Range slider, 0 to 56 | Which crashes involve many people, such as buses (more than 10 occupants), compared with single-occupant vehicles? |
| Crash date | `DATE_RANGE` | Date range | How do crashes change over a season or a time period within 2024? |

## Dashboard

The dashboard is `dashboards/overview.malloy`. Every tile and chart responds to all five menus.

### Questions it answers

1. **Which states and vehicle makes show up in the most crashes?**
2. **How do crashes change across the year, and which weekdays drive it?**
3. **Do travel speed and occupancy differ by vehicle make or by weekday?**

### KPI tiles

All of these are measures declared in the semantic model.

| Tile | Measure | What it shows |
|---|---|---|
| Vehicles in crashes | `total` | Number of vehicles involved in crashes |
| Avg travel speed (mph) | `avg_speed` | Average travel speed, for vehicles with a known speed only |
| Vehicles with a known speed | `known_speed_count` | How many vehicles the average speed is based on (see the caveat below) |
| Avg occupants per vehicle | `avg_occupants` | Average number of occupants, ignoring unknown counts |
| Highest posted speed limit | `max_speed_lim` | Highest speed limit at a crash location |

### Charts

| Question | Chart | View in the model |
|---|---|---|
| 1 | Bar chart: top 15 states by number of vehicles | `top_states` |
| 1 | Bar chart: top 15 makes by share of crashes | `top_makes` |
| 2 | Line chart: vehicles per month, one line per weekday | `crashes_by_month_and_weekday` |
| 3 | Bar chart: average travel speed for the 15 makes with the most crashes | `speed_by_top_makes` |
| 3 | Line chart: average occupants by weekday (1 = Sunday) | `avg_occupants_per_weekday` |

### Views reused from the semantic model

- `top_states`, `top_makes` and `speed_by_top_makes` are built on my earlier views `crashes_per_state`, `make_crash_percentage` and `avg_speed_per_make`, adding a sort order and a limit of 15.
- `avg_occupants_per_weekday` is used as it was, with a clearer chart tag.
- `crashes_by_month_and_weekday` is new.

## Screenshots

`Screenshot 1.png`, `Screenshot 2.png` and `Screenshot 3.png` in this folder show the dashboard in the browser, each with different menu choices. The dashboard is too tall to fit on one screen, so each screenshot shows only part of it, not the whole dashboard.

## Data cleaning in the model

`crashesModel.malloy` intentionally drops some rows from the source, in addition to the null-handling dimensions (`clean_NUMOCCS`, `clean_TRAV_SP`):

| Filter | Rows dropped |
|---|---|
| Invalid times (`HOUR` >= 24 or `MINUTE` >= 60) | 278 |
| Placeholder VINs (all 9s, 8s, 0s, etc.) | 1,866 |
| Invalid speed limits (`VSPD_LIM` >= 97) | 2,163 |

The VIN and speed-limit filters overlap, so together they drop **3,748** rows. Of 56,011 raw rows, **51,985** remain.

Crashes with more than 10 occupants (buses) are real, not errors. They are kept (30 rows) and can be selected with the occupants slider, which goes up to 56.

## Caveat: travel speed is often unknown

Most vehicles in some states have no recorded travel speed (the data uses codes of 990 or above for unknown or not reported). The model's `clean_TRAV_SP` turns those into nulls, so **Avg travel speed** (and the speed-by-make chart) only reflects vehicles with a known speed. That share varies a lot by state: for example about 54% in California, 44% in Oregon, 7% in Texas and 4% in Washington.

With a narrow set of filters the average can rest on very few vehicles. I found this when filtering to Washington, Sunday and 0 to 4 occupants: 123 of 127 vehicles had no speed, and the 4 that did were all at 0 mph, so the tile showed 0.0. The calculation was correct, but misleading. To make this visible, the dashboard has a **Vehicles with a known speed** tile next to the average, so a viewer can see how many vehicles the average is based on.

## How I checked the numbers

With every menu cleared, the "Vehicles in crashes" tile shows **51,985**. I confirmed this a second way by running SQL directly on the raw Parquet file with `malloyyo sql`. It has 56,011 rows. Removing the 278 rows with invalid times and the 3,748 rows with placeholder VINs or invalid speed limits (see Data cleaning above) leaves 51,985, which matches the dashboard.

## One thing the AI got wrong

While adding the menus, the AI flagged two `where:` clauses in my model (on `clean_VIN` and `max_speed_lim`) as a "bug", because they filter the whole source and not just their own field. That was wrong. I added them on purpose, to drop rows with no real VIN and rows with an invalid speed limit. I checked how many rows they drop (3,748 of the 55,733 rows with valid times) to confirm the effect was what I intended.

Ironically, the AI also offered this as a candidate for the "one thing the AI got wrong" note, so the mistake is the AI's assumption that my choice was an error. It was caught by me, because I know why I wrote the filters.

## How to run

```
malloyyo lint
malloyyo dashboard dev      # preview at http://localhost:4173
malloyyo dashboard bundle --out docs --title "2024 Car Crashes"
```
