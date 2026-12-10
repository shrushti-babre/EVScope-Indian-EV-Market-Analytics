import pandas as pd
from pathlib import Path

# Locate the existing datasets
data_path = Path(__file__).resolve().parent.parent / "public" / "data"

# Load both datasets
year_data = pd.read_csv(data_path / "ev_registrations_by_year_clean.csv")
state_data = pd.read_csv(data_path / "ev_registrations_by_state_clean.csv")

# Display basic information
print("YEAR-WISE DATA")
print("Shape:", year_data.shape)
print(year_data.head())
print(year_data.info())

print("\nSTATE-WISE DATA")
print("Shape:", state_data.shape)
print(state_data.head())
print(state_data.info())
# DATA QUALITY CHECKS

print("\n--- DATA QUALITY CHECKS ---")

print("\n1. Missing Values")
print("Year-wise:")
print(year_data.isnull().sum())

print("\nState-wise:")
print(state_data.isnull().sum())

print("\n2. Duplicate Rows")
print("Year-wise duplicates:", year_data.duplicated().sum())
print("State-wise duplicates:", state_data.duplicated().sum())

print("\n3. Negative Registrations")
print("Year-wise:", (year_data["Registrations"] < 0).sum())
print("State-wise:", (state_data["Registrations"] < 0).sum())

print("\n4. Unique Vehicle Categories")
print(year_data["Vehicle Category"].nunique())

print("\n5. Year Range")
print(year_data["Calendar Year"].min())
print(year_data["Calendar Year"].max())

print("\n6. Total Registrations")
print("Year-wise:", year_data["Registrations"].sum())
print("State-wise:", state_data["Registrations"].sum())
# BUSINESS ANALYSIS

print("\n--- BUSINESS ANALYSIS ---")

# 1. Registrations by year
yearly_trend = year_data.groupby("Calendar Year")["Registrations"].sum()

print("\n1. Registrations by Year")
print(yearly_trend)

print("\nHighest Registration Year:")
print(yearly_trend.idxmax(), "-", yearly_trend.max())

# 2. Registrations by vehicle category
category_analysis = (
    year_data.groupby("Vehicle Category")["Registrations"]
    .sum()
    .sort_values(ascending=False)
)

print("\n2. Top 5 Vehicle Categories")
print(category_analysis.head(5))

# 3. Registrations by state
state_analysis = (
    state_data.groupby("State")["Registrations"]
    .sum()
    .sort_values(ascending=False)
)

print("\n3. Top 5 States")
print(state_analysis.head(5))
# YEAR-OVER-YEAR GROWTH

yearly_growth = year_data.groupby("Calendar Year")["Registrations"].sum()

growth_percentage = yearly_growth.pct_change() * 100

print("\nYEAR-OVER-YEAR GROWTH")
print(growth_percentage.round(2))
# EXPORT ANALYSIS RESULTS

yearly_trend.to_csv("data-analysis/yearly_trend.csv")

category_analysis.to_csv("data-analysis/category_analysis.csv")

state_analysis.to_csv("data-analysis/state_analysis.csv")

growth_percentage.to_csv("data-analysis/yearly_growth.csv")

print("\nAnalysis files exported successfully!")