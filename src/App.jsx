import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Database,
  Zap,
  Car,
  Bike,
  Bus,
  TrendingUp,
  CalendarDays,
  Search,
  ChevronDown,
  ArrowUpRight,
  RotateCcw,
  Download,
  Menu,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./App.css";

const YEAR_CSV_PATH = "/data/ev_registrations_by_year_clean.csv";
const STATE_CSV_PATH = "/data/ev_registrations_by_state_clean.csv";
const COLORS = ["#20C9F5", "#16D6A5", "#9B75FF", "#F5BD4F", "#FF7D9C"];

function parseRows(text) {
  // Handles quoted CSV values, commas inside quotes, and Windows line endings.
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  return lines.map((line) => {
    const values = [];
    let value = "";
    let quoted = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"' && line[i + 1] === '"' && quoted) {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === "," && !quoted) {
        values.push(value.trim());
        value = "";
      } else {
        value += char;
      }
    }
    values.push(value.trim());
    return values;
  });
}

function normalizeHeader(value) {
  return String(value || "")
    .replace(/^\uFEFF/, "")
    .replace(/^"|"$/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function findColumn(headers, possibleNames) {
  return headers.findIndex((header) =>
    possibleNames.includes(normalizeHeader(header))
  );
}

function parseCSV(text) {
  const rows = parseRows(text);
  if (rows.length < 2) return [];

  const headers = rows[0];
  const categoryIndex = findColumn(headers, ["vehiclecategory", "category"]);
  const yearIndex = findColumn(headers, ["calendaryear", "year"]);
  const registrationsIndex = findColumn(headers, [
    "registrations",
    "totalregistrations",
    "numberofregistrations",
    "total",
  ]);

  if (categoryIndex < 0 || yearIndex < 0 || registrationsIndex < 0) {
    console.error("Year CSV headers not recognized:", headers);
    return [];
  }

  return rows.slice(1).filter((row) => row.length).map((row) => ({
    category: row[categoryIndex] || "Unknown",
    year: Number(String(row[yearIndex] || "").replace(/,/g, "")),
    registrations: Number(
      String(row[registrationsIndex] || "0").replace(/,/g, "")
    ),
  })).filter((row) =>
    row.category &&
    Number.isFinite(row.year) &&
    Number.isFinite(row.registrations)
  );
}

function parseStateCSV(text) {
  const rows = parseRows(text);
  if (rows.length < 2) return [];

  const headers = rows[0];
  const categoryIndex = findColumn(headers, [
    "vehiclecategory",
    "category",
  ]);
  const stateIndex = findColumn(headers, [
    "state",
    "statename",
    "stateut",
    "stateunionterritory",
    "stateorut",
  ]);
  const registrationsIndex = findColumn(headers, [
    "registrations",
    "totalregistrations",
    "numberofregistrations",
    "total",
  ]);

  if (stateIndex < 0 || registrationsIndex < 0) {
    console.error("State CSV headers not recognized:", headers);
    return [];
  }

  return rows.slice(1).filter((row) => row.length).map((row) => ({
    category: categoryIndex >= 0 ? (row[categoryIndex] || "All Categories") : "All Categories",
    state: row[stateIndex] || "",
    registrations: Number(
      String(row[registrationsIndex] || "0").replace(/,/g, "")
    ),
  })).filter((row) =>
    row.state &&
    Number.isFinite(row.registrations)
  );
}
function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value || 0));
}

function formatCompact(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return formatNumber(value);
}

function downloadCSV(rows) {
  const header = ["Vehicle Category", "Calendar Year", "Registrations"];
  const body = rows.map((row) =>
    [row.category, row.year, row.registrations]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(",")
  );
  const blob = new Blob([[header.join(","), ...body].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "evscope_filtered_registrations.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function App() {
  const [page, setPage] = useState("Overview");
  const [year, setYear] = useState("All Years");
  const [category, setCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [allRows, setAllRows] = useState([]);
  const [stateRows, setStateRows] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setDataLoading(true);
        setDataError("");
        const [yearResponse, stateResponse] = await Promise.all([
  fetch(YEAR_CSV_PATH),
  fetch(STATE_CSV_PATH),
]);

if (!yearResponse.ok) {
  throw new Error("Could not load the yearly CSV. Check its filename and public/data folder.");
}

const yearText = await yearResponse.text();
const yearData = parseCSV(yearText);

if (!yearData.length) {
  throw new Error("The yearly CSV loaded, but its columns could not be recognized.");
}

// State data is optional for the rest of the dashboard. If it is unavailable,
// the yearly charts and Data Explorer will still work.
let stateData = [];
if (stateResponse.ok) {
  const stateText = await stateResponse.text();
  stateData = parseStateCSV(stateText);
} else {
  console.warn("State CSV could not be loaded.");
}

if (!cancelled) {
  setAllRows(yearData);
  setStateRows(stateData);
}
      } catch (error) {
        if (!cancelled) setDataError(error.message || "Unable to load the CSV file.");
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const years = useMemo(
    () => [...new Set(allRows.map((row) => row.year))].sort((a, b) => a - b),
    [allRows]
  );

  const categories = useMemo(
    () => [...new Set(allRows.map((row) => row.category))].sort(),
    [allRows]
  );

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      const matchesYear = year === "All Years" || String(row.year) === year;
      const matchesCategory = category === "All Categories" || row.category === category;
      const matchesSearch =
        `${row.category} ${row.year} ${row.registrations}`
          .toLowerCase()
          .includes(search.toLowerCase());
      return matchesYear && matchesCategory && matchesSearch;
    });
  }, [allRows, year, category, search]);

  const chartRows = useMemo(() => {
    return allRows.filter((row) => {
      const matchesYear = year === "All Years" || String(row.year) === year;
      const matchesCategory = category === "All Categories" || row.category === category;
      return matchesYear && matchesCategory;
    });
  }, [allRows, year, category]);

  const totalRegistrations = chartRows.reduce((sum, row) => sum + row.registrations, 0);

  const yearlyData = useMemo(() => {
    const grouped = new Map();
    chartRows.forEach((row) => {
      grouped.set(row.year, (grouped.get(row.year) || 0) + row.registrations);
    });
    return [...grouped.entries()]
      .map(([yearValue, registrations]) => ({ year: String(yearValue), registrations }))
      .sort((a, b) => Number(a.year) - Number(b.year));
  }, [chartRows]);

  const categoryData = useMemo(() => {
    const grouped = new Map();
    chartRows.forEach((row) => {
      grouped.set(row.category, (grouped.get(row.category) || 0) + row.registrations);
    });
    return [...grouped.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [chartRows]);

  const categoryMixData = useMemo(() => {
    const topFive = categoryData.slice(0, 5);
    const remaining = categoryData.slice(5).reduce((sum, item) => sum + item.value, 0);
    return remaining > 0
      ? [...topFive, { name: "Other categories", value: remaining }]
      : topFive;
  }, [categoryData]);

  // State CSV has state + vehicle category totals, but no calendar-year field.
  const stateChartData = useMemo(() => {
    const grouped = new Map();

    stateRows
      .filter((row) => category === "All Categories" || row.category === category)
      .forEach((row) => {
        grouped.set(row.state, (grouped.get(row.state) || 0) + row.registrations);
      });

    return [...grouped.entries()]
      .map(([state, registrations]) => ({ state, registrations }))
      .sort((a, b) => b.registrations - a.registrations)
      .slice(0, 10);
  }, [stateRows, category]);

  const resetFilters = () => {
    setYear("All Years");
    setCategory("All Categories");
    setSearch("");
  };

  const pages = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Market Analysis", icon: ChartNoAxesCombined },
    { name: "Data Explorer", icon: Database },
  ];

  // Overview calculations respond to the shared filters.
  // The cumulative trend keeps the full timeline, but responds to vehicle category.
  const overviewTrendRows = useMemo(() => allRows.filter((row) =>
    category === "All Categories" || row.category === category
  ), [allRows, category]);

  const overviewFilteredRows = useMemo(() => allRows.filter((row) => {
    const matchesYear = year === "All Years" || String(row.year) === year;
    const matchesCategory = category === "All Categories" || row.category === category;
    return matchesYear && matchesCategory;
  }), [allRows, year, category]);

  const overviewYearlyData = useMemo(() => {
    const grouped = new Map();
    overviewTrendRows.forEach((row) => grouped.set(row.year, (grouped.get(row.year) || 0) + row.registrations));
    return [...grouped.entries()]
      .map(([yearValue, registrations]) => ({ year: Number(yearValue), registrations }))
      .sort((a, b) => a.year - b.year);
  }, [overviewTrendRows]);

  const cumulativeData = useMemo(() => {
    let runningTotal = 0;
    return overviewYearlyData.map((item) => {
      runningTotal += item.registrations;
      return { ...item, cumulative: runningTotal };
    });
  }, [overviewYearlyData]);

  const allGrowthData = useMemo(() => overviewYearlyData.slice(1).map((item, index) => {
    const previous = overviewYearlyData[index].registrations;
    return { year: String(item.year), growth: previous > 0 ? ((item.registrations - previous) / previous) * 100 : 0 };
  }), [overviewYearlyData]);

  const growthData = useMemo(() => year === "All Years"
    ? allGrowthData
    : allGrowthData.filter((item) => item.year === year), [allGrowthData, year]);

  const overviewCategoryTotals = useMemo(() => {
    const grouped = new Map();
    overviewFilteredRows.forEach((row) => grouped.set(row.category, (grouped.get(row.category) || 0) + row.registrations));
    return [...grouped.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [overviewFilteredRows]);

  const heatmapData = useMemo(() => {
    const yearsList = year === "All Years"
      ? overviewYearlyData.map((item) => item.year)
      : overviewYearlyData.filter((item) => String(item.year) === year).map((item) => item.year);
    const categoriesList = category === "All Categories"
      ? overviewCategoryTotals.slice(0, 8).map((item) => item.name)
      : overviewCategoryTotals.map((item) => item.name);
    const lookup = new Map();
    overviewFilteredRows.forEach((row) => lookup.set(`${row.category}__${row.year}`, row.registrations));
    return { years: yearsList, categories: categoriesList, values: lookup };
  }, [overviewFilteredRows, overviewYearlyData, overviewCategoryTotals, year, category]);

  const overviewTotal = overviewFilteredRows.reduce((sum, row) => sum + row.registrations, 0);
  const firstYearItem = overviewYearlyData[0];
  const lastYearItem = overviewYearlyData[overviewYearlyData.length - 1];
  const cagr = year === "All Years" && firstYearItem && lastYearItem && lastYearItem.year > firstYearItem.year && firstYearItem.registrations > 0
    ? (Math.pow(lastYearItem.registrations / firstYearItem.registrations, 1 / (lastYearItem.year - firstYearItem.year)) - 1) * 100
    : null;
  const strongestGrowth = (year === "All Years" ? allGrowthData : growthData).length
    ? [...(year === "All Years" ? allGrowthData : growthData)].sort((a, b) => b.growth - a.growth)[0]
    : null;
  const fastestCategory = overviewCategoryTotals[0];
  const latestGrowth = year === "All Years" ? allGrowthData[allGrowthData.length - 1] : growthData[0];

  const averagePerRecord = chartRows.length ? totalRegistrations / chartRows.length : 0;
  const latestYear = years.length ? years[years.length - 1] : "—";
  const latestYearTotal = allRows
    .filter((row) => row.year === latestYear)
    .reduce((sum, row) => sum + row.registrations, 0);

  // Market page insight metrics are calculated from the currently selected filters.
  const filteredStateRows = stateRows.filter(
    (row) => category === "All Categories" || row.category === category
  );
  const stateRegistrationTotal = filteredStateRows.reduce(
    (sum, row) => sum + row.registrations,
    0
  );
  const leadingState = stateChartData[0];
  const leadingCategory = categoryData[0];
  const leadingStateShare = stateRegistrationTotal && leadingState
    ? (leadingState.registrations / stateRegistrationTotal) * 100
    : 0;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Zap size={25} fill="currentColor" /></div>
          <div>
            <h2>EVScope</h2>
            <span>INDIA EV ANALYTICS</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav>
          {pages.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => {
                setPage(name);
                setMobileMenu(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="energy-card">
            <Zap size={20} />
            <p>Driving insights for India&apos;s electric future.</p>
          </div>
          <span className="sidebar-footer">EVSCOPE · MARKET INTELLIGENCE</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">
            <Menu size={22} />
          </button>
          <div className="breadcrumb">EVScope <span>/</span> {page}</div>
          <div className="topbar-right">
            <span className="live-dot"></span>
            <span>Analytics Dashboard</span>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span></span> INDIA ELECTRIC MOBILITY</div>
              <h1>
                {page === "Overview" && <>Indian EV Market <span>Overview</span></>}
                {page === "Market Analysis" && <>Explore the <span>EV Market</span></>}
                {page === "Data Explorer" && <>EV Data <span>Explorer</span></>}
              </h1>
              <p>
                {page === "Overview" && "Explore India's electric vehicle registrations and market trends."}
                {page === "Market Analysis" && "Compare registration patterns by year and vehicle category."}
                {page === "Data Explorer" && "Search, filter and export records from the registration dataset."}
              </p>
            </div>
            <div className="hero-visual">
              <div className="hero-glow"></div>
              <Car size={76} strokeWidth={1.1} />
              <Zap className="hero-bolt" size={25} />
            </div>
          </section>

          <section className="filter-bar">
            <div className="filter-title"><CalendarDays size={17} /> FILTER DATA</div>
            <label className="filter-control">
              <span>YEAR</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option>All Years</option>
                {years.map((item) => <option key={item} value={String(item)}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
            <label className="filter-control">
              <span>VEHICLE CATEGORY</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option>All Categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
            <button className="reset-btn" onClick={resetFilters}>
              <RotateCcw size={14} /> Reset
            </button>
          </section>

          {dataLoading && (
            <div className="panel" style={{ padding: 24 }}>
              Loading EV registration data...
            </div>
          )}

          {dataError && (
            <div className="panel" style={{ padding: 24, color: "#ffb4b4" }}>
              <AlertCircle size={18} /> {dataError}
              <p style={{ marginTop: 10 }}>
                Make sure <strong>ev_registrations_by_year_clean.csv</strong> is saved inside <strong>public/data</strong>.
              </p>
            </div>
          )}

          {!dataLoading && !dataError && (
            <>
              {page === "Overview" && (
                <div className="overview-dashboard">
                  <div className="overview-intro">
                    <div><span className="overview-kicker">EXECUTIVE SNAPSHOT</span><h2>India's EV adoption at a glance</h2><p>Indicators update based on the selected year and vehicle category.</p></div>
                    <span className="overview-period">{year === "All Years" ? `${firstYearItem?.year ?? "—"} — ${lastYearItem?.year ?? "—"}` : year} · {category === "All Categories" ? "ALL CATEGORIES" : category.toUpperCase()}</span>
                  </div>

                  <section className="kpi-grid overview-kpis">
                    <Kpi icon={<Car />} label="TOTAL REGISTRATIONS" value={formatCompact(overviewTotal)} change={year === "All Years" ? "All available calendar years" : `Selected year: ${year}`} tone="cyan" />
                    <Kpi icon={<TrendingUp />} label="LONG-TERM CAGR" value={cagr === null ? "—" : `${cagr.toFixed(1)}%`} change={year === "All Years" ? "Annualized first-to-latest year rate" : "Select All Years to calculate long-term CAGR"} tone="green" />
                    <Kpi icon={<Zap />} label="LEADING CATEGORY" value={fastestCategory?.name || "—"} change={fastestCategory ? `${((fastestCategory.value / (overviewTotal || 1)) * 100).toFixed(1)}% of registrations` : "No category data"} tone="blue" />
                    <Kpi icon={<CalendarDays />} label="STRONGEST YOY GROWTH" value={strongestGrowth ? `${strongestGrowth.growth.toFixed(1)}%` : "—"} change={strongestGrowth ? `Recorded in ${strongestGrowth.year}` : "Not enough annual data"} tone="purple" />
                  </section>

                  <section className="overview-feature-grid">
                    <div className="panel overview-cumulative-panel">
                      <PanelTitle title="Cumulative EV Adoption" subtitle="Running total of registrations across the available years" tag="ADOPTION" />
                      <div className="overview-chart cumulative-chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={cumulativeData} margin={{ top: 12, right: 12, left: 2, bottom: 0 }}>
                            <defs><linearGradient id="cumulativeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#20C9F5" stopOpacity={0.42}/><stop offset="100%" stopColor="#20C9F5" stopOpacity={0.02}/></linearGradient></defs>
                            <CartesianGrid stroke="#203954" strokeDasharray="3 5" vertical={false}/>
                            <XAxis dataKey="year" stroke="#7893AD" tickLine={false} axisLine={false}/>
                            <YAxis stroke="#7893AD" tickLine={false} axisLine={false} tickFormatter={formatCompact}/>
                            <Tooltip labelFormatter={(label) => `Year ${label}`} formatter={(value) => [formatNumber(value), "Cumulative registrations"]} contentStyle={{ background: "#10263D", border: "1px solid #28617A", borderRadius: 10 }}/>
                            <Area type="monotone" dataKey="cumulative" stroke="#24D2F2" strokeWidth={3} fill="url(#cumulativeFill)" activeDot={{ r: 5 }}/>
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="chart-footnote">Cumulative sum of yearly registrations; not a count of unique vehicles currently on the road.</div>
                    </div>

                    <div className="panel overview-growth-panel">
                      <PanelTitle title="Year-on-Year Growth" subtitle="Annual change in registrations compared with the previous year" tag="GROWTH %" />
                      <div className="overview-chart growth-chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={growthData} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid stroke="#203954" strokeDasharray="3 5" vertical={false}/>
                            <XAxis dataKey="year" stroke="#7893AD" tickLine={false} axisLine={false}/>
                            <YAxis stroke="#7893AD" tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`}/>
                            <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, "YoY growth"]} contentStyle={{ background: "#10263D", border: "1px solid #28617A", borderRadius: 10 }}/>
                            <Bar dataKey="growth" name="YoY growth" fill="#16D6A5" radius={[5, 5, 0, 0]}/>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="growth-summary"><span>{year === "All Years" ? "Latest available annual change" : `Annual change for ${year}`}</span><strong>{latestGrowth ? `${latestGrowth.growth.toFixed(1)}%` : "—"}</strong></div>
                    </div>
                  </section>

                  <section className="panel heatmap-panel">
                    <PanelTitle title="Category Growth Heatmap" subtitle="Registration volume by vehicle category and calendar year · brighter cells indicate higher volume within each category" tag="CATEGORY × YEAR"/>
                    <div className="heatmap-scroll">
                      <div className="heatmap-grid" style={{ gridTemplateColumns: `minmax(150px, 1.6fr) repeat(${heatmapData.years.length}, minmax(42px, 1fr))` }}>
                        <div className="heatmap-head">VEHICLE CATEGORY</div>
                        {heatmapData.years.map((item) => <div className="heatmap-head heatmap-year" key={item}>{item}</div>)}
                        {heatmapData.categories.map((name) => {
                          const vals = heatmapData.years.map((yr) => heatmapData.values.get(`${name}__${yr}`) || 0);
                          const max = Math.max(...vals, 1);
                          return <React.Fragment key={name}>
                            <div className="heatmap-category" title={name}>{name}</div>
                            {heatmapData.years.map((yr) => {
                              const value = heatmapData.values.get(`${name}__${yr}`) || 0;
                              const intensity = value / max;
                              return <div key={`${name}-${yr}`} className="heat-cell" title={`${name} · ${yr}: ${formatNumber(value)}`} style={{ background: value ? `rgba(32, 201, 245, ${0.10 + intensity * 0.78})` : "rgba(117, 145, 168, .07)" }}>{value ? formatCompact(value) : "—"}</div>;
                            })}
                          </React.Fragment>;
                        })}
                      </div>
                    </div>
                    <div className="chart-footnote">Showing categories and years matching the selected filters (up to eight categories when no category is selected). Cell intensity is scaled within each category.</div>
                  </section>

                  <section className="overview-insights">
                    <div className="overview-insights-heading"><div><span className="overview-kicker">DATA-LED TAKEAWAYS</span><h3>What the numbers tell us</h3></div></div>
                    <div className="insight-grid">
                      <Insight icon={<TrendingUp />} title="Growth milestone" text={strongestGrowth ? `The strongest year-on-year increase in the selected view was ${strongestGrowth.growth.toFixed(1)}% in ${strongestGrowth.year}.` : "More than one year of data is needed to calculate annual growth."}/>
                      <Insight icon={<Car />} title="Leading segment" text={fastestCategory ? `${fastestCategory.name} is the largest category, accounting for ${((fastestCategory.value / (overviewTotal || 1)) * 100).toFixed(1)}% of registrations.` : "Category totals are not available."}/>
                      <Insight icon={<Database />} title="Dataset coverage" text={`${overviewFilteredRows.length} records match the current filters, covering ${new Set(overviewFilteredRows.map((row) => row.year)).size} year(s) and ${new Set(overviewFilteredRows.map((row) => row.category)).size} vehicle category/categories.`}/>
                    </div>
                  </section>
                  <p className="overview-data-note"><strong>Methodology:</strong> Growth rates and cumulative totals are calculated from yearly registration records. The latest year may represent partial-year reporting; confirm the source's reporting cut-off before interpreting it as a complete year.</p>
                </div>
              )}

              {page === "Market Analysis" && (
                <>
                  <section className="kpi-grid market-kpi-grid">
                    <Kpi
                      icon={<TrendingUp />}
                      label="TOTAL REGISTRATIONS"
                      value={formatCompact(totalRegistrations)}
                      change="Across selected years and categories"
                      tone="cyan"
                    />
                    <Kpi
                      icon={<Car />}
                      label="LEADING VEHICLE CATEGORY"
                      value={leadingCategory ? leadingCategory.name : "—"}
                      change={leadingCategory ? `${formatCompact(leadingCategory.value)} registrations` : "No category data available"}
                      tone="green"
                    />
                    <Kpi
                      icon={<Bike />}
                      label="TOP REGISTERING STATE"
                      value={leadingState ? leadingState.state : "—"}
                      change={leadingState ? `${formatCompact(leadingState.registrations)} registrations` : "No state data available"}
                      tone="blue"
                    />
                    <Kpi
                      icon={<ArrowUpRight />}
                      label="TOP STATE SHARE"
                      value={leadingState ? `${leadingStateShare.toFixed(1)}%` : "—"}
                      change="Share of state-dataset registrations"
                      tone="purple"
                    />
                  </section>
                  <section className="charts-grid market-grid">
                  <div className="panel">
                    <PanelTitle title="Registrations by Calendar Year" subtitle="Year-wise total registrations" />
                    <div className="chart-area">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={yearlyData}>
                          <CartesianGrid stroke="#203954" strokeDasharray="3 5" vertical={false} />
                          <XAxis dataKey="year" stroke="#A8BED1" />
                          <YAxis stroke="#7893AD" tickFormatter={formatCompact} />
                          <Tooltip formatter={(value) => formatNumber(value)} contentStyle={{ background: "#10263D", border: "1px solid #28617A", borderRadius: 10 }} />
                          <Bar dataKey="registrations" name="Registrations" fill="#20C9F5" radius={[7, 7, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="panel">
                    <PanelTitle title="Vehicle Category Mix" subtitle="Share of registrations by vehicle category" />
                    <div className="chart-area">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryMixData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="46%"
                            innerRadius="48%"
                            outerRadius="76%"
                            paddingAngle={3}
                            stroke="none"
                          >
                            {categoryMixData.map((item, index) => (
                              <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => formatNumber(value)}
                            contentStyle={{ background: "#10263D", border: "1px solid #28617A", borderRadius: 10 }}
                          />
                          <Legend
                            verticalAlign="bottom"
                            height={42}
                            wrapperStyle={{ color: "#A8BED1", fontSize: "11px" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="panel market-wide">
                    <PanelTitle title="Top 10 States" subtitle="State-wise registrations from the state dataset" />
                    <div className="chart-area">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={stateChartData}
                          layout="vertical"
                          margin={{ left: 12, right: 20 }}
                        >
                          <CartesianGrid stroke="#203954" strokeDasharray="3 5" horizontal={false} />
                          <XAxis type="number" stroke="#7893AD" tickFormatter={formatCompact} />
                          <YAxis
                            type="category"
                            dataKey="state"
                            stroke="#A8BED1"
                            width={145}
                            tickLine={false}
                            tick={{ fontSize: 10 }}
                            tickFormatter={(value) =>
                              value.length > 20 ? `${value.slice(0, 18)}…` : value
                            }
                          />
                          <Tooltip formatter={(value) => formatNumber(value)} contentStyle={{ background: "#10263D", border: "1px solid #28617A", borderRadius: 10 }} />
                          <Bar dataKey="registrations" name="Registrations" fill="#16D6A5" radius={[0, 7, 7, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="panel market-wide" style={{ padding: 20 }}>
                    <p style={{ margin: 0 }}>
                      <strong>Data note:</strong> Year-wise trends use the yearly dataset. State-wise totals use the separate state dataset and can be filtered by vehicle category, but that file does not contain calendar-year or manufacturer fields.
                    </p>
                  </div>
                </section>
                </>
              )}

              {page === "Data Explorer" && (
                <section className="panel data-panel">
                  <PanelTitle title="EV Registration Records" subtitle="Explore records from the downloaded yearly dataset" />
                  <div className="table-toolbar">
                    <div className="search-box">
                      <Search size={17} />
                      <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search vehicle category, year or registrations..."
                      />
                    </div>
                    <button className="export-btn" onClick={() => downloadCSV(filteredRows)}>
                      <Download size={15} /> Export CSV
                    </button>
                  </div>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>CALENDAR YEAR</th>
                          <th>VEHICLE CATEGORY</th>
                          <th>REGISTRATIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRows.map((row, index) => (
                          <tr key={`${row.year}-${row.category}-${index}`}>
                            <td>{row.year}</td>
                            <td><span className="category-pill">{row.category}</span></td>
                            <td>{formatNumber(row.registrations)}</td>
                          </tr>
                        ))}
                        {filteredRows.length === 0 && (
                          <tr><td colSpan="3" className="empty-state">No matching records found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="table-footer">Showing {formatNumber(filteredRows.length)} of {formatNumber(allRows.length)} records</div>
                </section>
              )}
            </>
          )}

          <footer className="footer">
            <span>EVSCOPE <i>•</i> INDIAN ELECTRIC VEHICLE MARKET ANALYTICS</span>
            <span>DATA-DRIVEN MOBILITY INSIGHTS <Zap size={13} /></span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function Kpi({ icon, label, value, change, tone }) {
  return (
    <div className={`kpi-card ${tone} ${label.includes("LEADING") ? "kpi-leading-category" : ""}`}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-info">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{change}</small>
      </div>
      <ArrowUpRight className="kpi-arrow" size={17} />
    </div>
  );
}

function PanelTitle({ title, subtitle, tag }) {
  return (
    <div className="panel-heading">
      <div><h3>{title}</h3><p>{subtitle}</p></div>
      {tag && <span className="panel-tag">{tag}</span>}
    </div>
  );
}

function Insight({ icon, title, text }) {
  return (
    <div className="insight-card">
      <div className="insight-icon">{icon}</div>
      <div><h4>{title}</h4><p>{text}</p></div>
    </div>
  );
}

export default App;




























