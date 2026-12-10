EVScope – Indian EV Market Analytics

EVScope is an interactive data analytics dashboard designed to explore electric vehicle (EV) registration trends across India. It provides insights into EV adoption, vehicle categories, and state-wise market distribution through interactive visualizations.

🔗 Live Demo

"View EVScope Dashboard" (https://ev-scope-indian-ev-market-analytics.vercel.app/)

📊 Project Features

- Overview: Executive snapshot of India's EV market, including key performance indicators and adoption trends.
- Market Analysis: Explore registration trends, vehicle category distribution, and state-wise comparisons.
- Data Explorer: Search, filter, inspect, and export EV registration records as CSV.
- Interactive Filters: Explore the data using available filters.
- Data Visualization: Understand market patterns through interactive charts and dashboards.

## Data Analysis

### Python & Pandas
- Dataset inspection and profiling
- Duplicate and missing-value checks
- Registration analysis by year, state and vehicle category
- Year-over-year growth analysis

### SQL
- Dataset summary and aggregation
- State-wise and category-wise analysis
- Year-over-year growth queries
- Data quality checks and cross-dataset validation

Analysis scripts and SQL queries are available in the `data-analysis` folder.

## 📸 Dashboard Screenshots

### 1. Overview
![Overview](public/evscope-overview.png)

### 2. Market Analysis
![Market Analysis](public/evscope-market-analysis.png)

### 3. Data Explorer
![Data Explorer](public/evscope-data-explorer.png)

## 📊 Key Insights

- Total EV registrations recorded in the dataset: approximately 11.24 million.
- Two Wheelers (NT) represent the largest vehicle category.
- Uttar Pradesh has the highest state-wise EV registrations.
- The dashboard helps explore EV adoption trends across years, vehicle categories, and states.

## 🛠️ Tech Stack

### Data Analysis
- Python
- Pandas
- SQL (SQL Server)

### Data Visualization & Dashboard
- React.js
- JavaScript
- Recharts
- CSS
- Lucide React

### Development Tools
- VS Code
- Git & GitHub
- Vite

📁 Dataset

The project uses cleaned EV registration datasets:

- "ev_registrations_by_year_clean.csv"
- "ev_registrations_by_state_clean.csv"

These datasets support year-wise and state-wise analysis of electric vehicle registrations in India.

🚀 Run Locally

Clone the repository:

git clone https://github.com/shrushti-babre/EVScope-Indian-EV-Market-Analytics.git

Navigate to the project folder:

cd EVScope-Indian-EV-Market-Analytics

Install dependencies:

npm install

Start the development server:

npm run dev

Open the local URL shown in your terminal.

🎯 Project Objective

The objective of EVScope is to transform EV registration data into meaningful insights that help users understand electric vehicle adoption patterns and explore the Indian EV market.


## 🚀 Future Improvements

- Add manufacturer-wise analysis.
- Include monthly EV registration trends.
- Integrate more recent EV registration data.
- Expand interactive visualizations.