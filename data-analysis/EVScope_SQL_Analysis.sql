-- EVScope: Indian EV Market Analytics
-- PostgreSQL analysis script
-- Create these tables, import the two cleaned CSVs using pgAdmin Import,
-- then run the analysis queries below.
--
-- CSV-to-table mapping (Header = Yes):
-- ev_yearly: vehicle_category, calendar_year, registrations
-- ev_state:  vehicle_category, state, registrations

CREATE TABLE IF NOT EXISTS ev_yearly (
    vehicle_category VARCHAR(150),
    calendar_year INTEGER,
    registrations BIGINT
);

CREATE TABLE IF NOT EXISTS ev_state (
    vehicle_category VARCHAR(150),
    state VARCHAR(150),
    registrations BIGINT
);

-- Optional: uncomment before re-importing to clear old rows.
-- TRUNCATE TABLE ev_yearly, ev_state;

-- 1. Dataset overview
SELECT 'Year-wise' AS dataset, COUNT(*) AS records,
       COUNT(DISTINCT vehicle_category) AS vehicle_categories,
       SUM(registrations) AS total_registrations
FROM ev_yearly
UNION ALL
SELECT 'State-wise', COUNT(*),
       COUNT(DISTINCT vehicle_category),
       SUM(registrations)
FROM ev_state;

-- 2. Year-wise registration trend
SELECT calendar_year, SUM(registrations) AS total_registrations
FROM ev_yearly
GROUP BY calendar_year
ORDER BY calendar_year;

-- 3. Year-over-year growth percentage
WITH yearly_totals AS (
    SELECT calendar_year, SUM(registrations) AS total_registrations
    FROM ev_yearly
    GROUP BY calendar_year
),
yearly_comparison AS (
    SELECT calendar_year, total_registrations,
           LAG(total_registrations) OVER (ORDER BY calendar_year) AS previous_year_registrations
    FROM yearly_totals
)
SELECT calendar_year, total_registrations, previous_year_registrations,
       ROUND(100.0 * (total_registrations - previous_year_registrations)
             / NULLIF(previous_year_registrations, 0), 2) AS yoy_growth_percentage
FROM yearly_comparison
ORDER BY calendar_year;

-- 4. Top 10 vehicle categories
SELECT vehicle_category, SUM(registrations) AS total_registrations
FROM ev_yearly
GROUP BY vehicle_category
ORDER BY total_registrations DESC
LIMIT 10;

-- 5. Top 10 states
SELECT state, SUM(registrations) AS total_registrations
FROM ev_state
GROUP BY state
ORDER BY total_registrations DESC
LIMIT 10;

-- 6. Vehicle-category registrations by state
SELECT state, vehicle_category, SUM(registrations) AS total_registrations
FROM ev_state
GROUP BY state, vehicle_category
ORDER BY state, total_registrations DESC;

-- 7. Registration share by vehicle category
WITH category_totals AS (
    SELECT vehicle_category, SUM(registrations) AS total_registrations
    FROM ev_yearly
    GROUP BY vehicle_category
)
SELECT vehicle_category, total_registrations,
       ROUND(100.0 * total_registrations
             / NULLIF(SUM(total_registrations) OVER (), 0), 2) AS registration_share_percentage
FROM category_totals
ORDER BY total_registrations DESC;

-- 8. Data quality checks
SELECT 'ev_yearly' AS table_name,
       COUNT(*) FILTER (WHERE vehicle_category IS NULL OR calendar_year IS NULL OR registrations IS NULL) AS rows_with_nulls,
       COUNT(*) FILTER (WHERE registrations < 0) AS rows_with_negative_registrations
FROM ev_yearly
UNION ALL
SELECT 'ev_state',
       COUNT(*) FILTER (WHERE vehicle_category IS NULL OR state IS NULL OR registrations IS NULL),
       COUNT(*) FILTER (WHERE registrations < 0)
FROM ev_state;

-- 9. Cross-check totals between the two datasets
SELECT
    (SELECT SUM(registrations) FROM ev_yearly) AS yearwise_total,
    (SELECT SUM(registrations) FROM ev_state) AS statewise_total,
    (SELECT SUM(registrations) FROM ev_yearly)
      - (SELECT SUM(registrations) FROM ev_state) AS difference;

-- Note: Treat 2026 as potentially partial-year data unless source coverage confirms otherwise.
