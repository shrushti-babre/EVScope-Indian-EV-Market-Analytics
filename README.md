# EVScope — Indian EV Market Analytics

EVScope is an interactive analytics dashboard for exploring electric-vehicle registration patterns in India. It brings together year-wise and state-wise registration data in one React application, with filters, visual summaries, record-level exploration, and CSV export.

## Project objectives

- Understand how EV registrations change across calendar years.
- Compare registration volumes across vehicle categories.
- Identify states with the highest recorded registration totals.
- Explore the underlying year/category records through search and filters.
- Export the currently filtered records for further analysis.

## Dashboard pages

### 1. Overview
An executive snapshot of the dataset, including:
- Total registrations for the selected year/category view.
- Long-term annual-registration CAGR (available when **All Years** is selected).
- Leading vehicle category and its share.
- Strongest year-on-year growth in the selected view.
- Cumulative registration trend, year-on-year growth chart, and category-by-year heatmap.

The cumulative trend intentionally retains the full year timeline when a single year is selected; the selected vehicle category changes the trend.

### 2. Market Analysis
A more detailed view of:
- Year-wise registration trends.
- Vehicle-category mix and comparison.
- Top registering states.
- Leading vehicle category, leading state, and state share.

**Data limitation:** the year-wise CSV contains calendar year, vehicle category, and registrations. The state-wise CSV contains state, vehicle category, and registrations, but no calendar-year field. Therefore, state totals cannot be broken down by year using the supplied files.

### 3. Data Explorer
A record-level table with:
- Search across the displayed registration records.
- Year and vehicle-category filters.
- CSV export of the filtered records.

## Dataset

The project currently uses two cleaned CSV files:

| File | Grain | Columns | Records |
|---|---|---|---:|
| `ev_registrations_by_year_clean.csv` | Vehicle category × calendar year | Vehicle Category, Calendar Year, Registrations | 221 |
| `ev_registrations_by_state_clean.csv` | Vehicle category × state/UT | Vehicle Category, State, Registrations | 612 |

### Dataset summary

The supplied files contain:
- **11,240,810** registrations in each dataset.
- **17** vehicle categories.
- **13** calendar years in the year-wise file (2014–2026).
- **36** states/UTs in the state-wise file.

Largest categories by total registrations in the supplied data:
1. TWO WHEELER(NT): 6,374,420
2. THREE WHEELER(T): 3,923,655
3. LIGHT MOTOR VEHICLE: 749,683

Highest state totals in the supplied state-wise file:
1. Uttar Pradesh: 1,942,761
2. Maharashtra: 1,269,817
3. Karnataka: 978,583

These are descriptive totals from the supplied cleaned files, not forecasts or market-share estimates for the entire vehicle fleet.

### Data quality checks performed

On the supplied CSV files:
- No missing values were found in the three columns of either file.
- No duplicate vehicle-category/year keys were found in the year-wise file.
- No duplicate vehicle-category/state keys were found in the state-wise file.
- No negative registration values were found.
- Zero-registration rows are present and have been retained.

### Source and coverage note

The CSV files supplied to this project do not contain source metadata or an extraction timestamp. **Add the original data portal name, source URL, and download/extraction date here before publishing the repository.** Do not present 2026 as a complete calendar year unless the source confirms that the data covers the full year. Treat the 2026 total as potentially incomplete until its coverage is verified.

## Tech stack

- React
- Vite
- JavaScript
- Recharts
- Lucide React
- CSS

## Project structure

The app expects the CSV files at these public paths:

```text
EVScope/
├── public/
│   └── data/
│       ├── ev_registrations_by_year_clean.csv
│       └── ev_registrations_by_state_clean.csv
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

If your existing project uses a slightly different source-file structure, keep that structure and preserve the two CSV paths expected by the application:

```text
/data/ev_registrations_by_year_clean.csv
/data/ev_registrations_by_state_clean.csv
```

## Run locally

1. Install [Node.js](https://nodejs.org/) (LTS recommended).
2. Clone this repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/EVScope-Indian-EV-Market-Analytics.git
   ```

3. Move into the project folder:

   ```bash
   cd EVScope-Indian-EV-Market-Analytics
   ```

4. Install the project dependencies:

   ```bash
   npm install
   ```

5. Start the Vite development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed in the terminal (commonly `http://localhost:5173/`).

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Before publishing

- [ ] Add the original dataset source name and URL.
- [ ] Add the data extraction/download date and clarify 2026 coverage.
- [ ] Confirm both CSVs are inside `public/data/`.
- [ ] Confirm `npm run build` completes successfully.
- [ ] Add clear screenshots in a `screenshots/` folder and link them here.
- [ ] Replace `YOUR-USERNAME` in the clone URL after creating the GitHub repository.

## Future improvements

- Add monthly registration data for seasonality analysis, if a reliable source is available.
- Add manufacturer-level data, if available and appropriately licensed.
- Add automated data validation and a documented refresh process.
- Add deployment instructions and a live dashboard link after deployment.

---

**Portfolio note:** This project demonstrates interactive data exploration and dashboard development. In an interview, explain the dataset grain, the difference between annual and state-level data, the filters, and the limitations of interpreting the latest year.
