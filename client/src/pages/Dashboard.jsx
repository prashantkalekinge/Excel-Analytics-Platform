// Dashboard.jsx
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
import Plot from "react-plotly.js";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import {
  HomeIcon,
  ArrowUpTrayIcon,
  ClockIcon,
  UserIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

// === Axios setup: attach token automatically and auto-login demo if missing ===
axios.defaults.baseURL = ""; // use relative path so Vite proxy (if any) works
axios.interceptors.request.use(
  async (config) => {
    let token = localStorage.getItem("token");
    if (!token) {
      // try a safe-demo auto-login (non-invasive). If your backend requires a real user,
      // remove this and ensure user logs in first.
      try {
        const res = await axios.post("/api/auth/login", { email: "demo@excel.com" });
        token = res.data?.token;
        if (token) {
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(res.data.user || {}));
        }
      } catch (e) {
        // ignore auto-login failure — the request will proceed without token
        // and backend will respond with 401 if auth is required.
        console.warn("Auto-login failed (ok if you don't have demo user).", e?.message);
      }
    }
    if (token) config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
    return config;
  },
  (error) => Promise.reject(error)
);

export default function Dashboard() {
  const [columns, setColumns] = useState([]);
  const [dataRows, setDataRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [xAxis, setXAxis] = useState("");
  const [yAxis, setYAxis] = useState("");
  const [chartType, setChartType] = useState("bar");
  const [use3D, setUse3D] = useState(false);
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ savedCount: 0, analyticsCount: 0, monthly: Array(12).fill(0) });

  const chartRef = useRef();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    loadProfileAndStats();
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load profile + stats (uses axios interceptor for token)
  const loadProfileAndStats = async () => {
    try {
      const [profileRes, statsRes] = await Promise.allSettled([
        axios.get("/api/profile"),
        axios.get("/api/stats"),
      ]);

      if (profileRes.status === "fulfilled") setUser(profileRes.value.data.user || null);

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data || stats);
      } else {
        // fallback: try history endpoint to compute savedCount
        try {
          const hist = await axios.get("/api/history");
          setStats((s) => ({ ...s, savedCount: hist.data?.length || hist.data?.items?.length || 0 }));
        } catch (e) {
          // ignore
        }
      }
    } catch (e) {
      console.error("Error loading profile/stats:", e);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await axios.get("/api/history");
      // backend might return { items: [...] } or array directly
      const items = Array.isArray(res.data) ? res.data : res.data.items || res.data;
      setHistory(items || []);
    } catch (err) {
      console.error("Error loading history:", err);
    }
  };

  // --- File upload & parsing ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const workbook = XLSX.read(evt.target.result, { type: "binary" });
        const first = workbook.SheetNames[0];
        const sheet = workbook.Sheets[first];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: null }); // array of objects
        setDataRows(json || []);
        setColumns(Object.keys(json[0] || {}));
        // If sheet has a simple table layout (header row + rows), prepare default axes
        if (json.length > 0) {
          const keys = Object.keys(json[0]);
          setXAxis((k) => k || keys[0] || "");
          setYAxis((k) => k || keys[1] || keys[0] || "");
        }
        // optionally send file to backend as binary (if you want server-side storage)
        // we'll also save a simple history record
        saveHistoryOnServer(file.name, json.length || 0);
      } catch (err) {
        console.error("Error parsing Excel:", err);
      }
    };
    reader.readAsBinaryString(file);
  };

  // Save simple metadata to backend history (headers included by axios interceptor)
  const saveHistoryOnServer = async (name, rows) => {
    try {
      await axios.post("/api/history", { title: name, rows });
      // refresh history and stats
      await loadHistory();
      await loadProfileAndStats();
    } catch (err) {
      console.error("Error saving history:", err);
    }
  };

  // Build chart data from selected xAxis / yAxis
  const buildChartData = () => {
    if (!xAxis || !yAxis || dataRows.length === 0) return null;
    const labels = dataRows.map((r) => String(r[xAxis] ?? ""));
    const values = dataRows.map((r) => {
      const v = r[yAxis];
      const n = Number(v);
      return Number.isFinite(n) ? n : (typeof v === "string" && v.trim() !== "" ? v.length : 0);
    });

    const dataset = {
      labels,
      datasets: [
        {
          label: yAxis,
          data: values,
          backgroundColor: "rgba(59,130,246,0.7)",
        },
      ],
    };
    return dataset;
  };

  const chartDataset = buildChartData();

  // Download chart as PNG
  const handleDownloadPNG = () => {
    try {
      // react-chartjs-2 exposes chart instance differently; use chartRef.current?.canvas if available
      const chartInstance = chartRef.current;
      // if using react-chartjs-2 v5, chartRef.current?.toBase64Image may work when ref is set to the chart
      const base64 = chartInstance?.toBase64Image ? chartInstance.toBase64Image() : null;
      if (base64) {
        const a = document.createElement("a");
        a.href = base64;
        a.download = `${fileName || "chart"}.png`;
        a.click();
      } else {
        // fallback: render container to canvas
        const el = document.querySelector(".dashboard-chart-capture");
        if (!el) return;
        html2canvas(el).then((canvas) => {
          const img = canvas.toDataURL("image/png");
          const a = document.createElement("a");
          a.href = img;
          a.download = `${fileName || "chart"}.png`;
          a.click();
        });
      }
    } catch (err) {
      console.error("Download PNG failed:", err);
    }
  };

  // Download PDF
  const handleDownloadPDF = async () => {
    try {
      const el = document.querySelector(".dashboard-chart-capture");
      if (!el) return;
      const canvas = await html2canvas(el);
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 10, width, height);
      pdf.save(`${fileName || "chart"}.pdf`);
    } catch (err) {
      console.error("Download PDF failed:", err);
    }
  };

  // Save a snapshot of current chart + metadata to history endpoint (server-driven)
  const handleSaveHistory = async () => {
    try {
      await axios.post("/api/history/save", {
        title: fileName || "Uploaded chart",
        chartType,
        data: dataRows,
      });
      await loadHistory();
      await loadProfileAndStats();
    } catch (err) {
      console.error("Error saving history:", err);
    }
  };

  // Render chart component (2D or 3D)
  const renderChart = () => {
    if (!chartDataset) return <p className="text-gray-500">Select X and Y and upload a file to see chart</p>;

    if (use3D) {
      // Plotly 3D scatter
      return (
        <Plot
          data={[
            {
              type: "scatter3d",
              mode: "markers+lines",
              x: chartDataset.labels,
              y: chartDataset.datasets[0].data,
              z: chartDataset.datasets[0].data.map((_, i) => i),
              marker: { size: 5 },
            },
          ]}
          layout={{ title: `${chartType.toUpperCase()} (3D)`, autosize: true, margin: { t: 40 } }}
          style={{ width: "100%", height: 360 }}
          config={{ responsive: true }}
        />
      );
    }

    const commonOptions = {
      responsive: true,
      plugins: { legend: { position: "top" }, title: { display: !!chartType, text: `${chartType.toUpperCase()} Chart` } },
    };

    const chartProps = { data: chartDataset, options: commonOptions, ref: chartRef };

    switch (chartType) {
      case "line":
        return <Line {...chartProps} />;
      case "pie":
        // pie expects labels & single dataset; create a pie dataset from current
        return <Pie data={{ labels: chartDataset.labels, datasets: [{ data: chartDataset.datasets[0].data }] }} options={commonOptions} />;
      case "doughnut":
        return <Doughnut data={{ labels: chartDataset.labels, datasets: [{ data: chartDataset.datasets[0].data }] }} options={commonOptions} />;
      default:
        return <Bar {...chartProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
      {/* Top Navbar */}
      <div className="flex justify-between items-center px-6 py-4 bg-white dark:bg-gray-800 shadow">
        <h1 className="text-xl font-bold">Excel Analytics Dashboard</h1>
        <div className="flex items-center gap-4">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-300" />
            <span className="text-gray-700">{user?.name || "Profile"}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex p-6 gap-6">
        {/* Sidebar */}
        <aside className="w-72 border-r bg-white dark:bg-gray-800 p-6">
          <h2 className="text-2xl font-semibold mb-6">Excel Analytics</h2>
          <nav className="flex flex-col gap-2">
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100">
              <HomeIcon className="w-5 h-5" />
              <span>Dashboard</span>
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100">
              <ArrowUpTrayIcon className="w-5 h-5" />
              <span>Upload</span>
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100">
              <ClockIcon className="w-5 h-5" />
              <span>History</span>
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100">
              <UserIcon className="w-5 h-5" />
              <span>Profile</span>
            </a>
          </nav>
        </aside>

        {/* Dashboard area */}
        <main className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="rounded-xl border p-6 bg-white">
              <div className="text-gray-600 text-lg">Saved</div>
              <div className="mt-2 text-5xl font-semibold">{stats.savedCount ?? 0}</div>
            </div>
            <div className="rounded-xl border p-6 bg-white">
              <div className="text-gray-600 text-lg">Analytics</div>
              <div className="mt-2 text-5xl font-semibold">{stats.analyticsCount ?? 0}</div>
            </div>
          </div>

          {/* Upload & controls */}
          <div className="rounded-xl border p-6 bg-white mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="mb-2 md:mb-0" />
              <div className="flex gap-3 items-center">
                <select value={xAxis} onChange={(e) => setXAxis(e.target.value)} className="border p-2 rounded w-40">
                  <option value="">Select X</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>

                <select value={yAxis} onChange={(e) => setYAxis(e.target.value)} className="border p-2 rounded w-40">
                  <option value="">Select Y</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>

                <select value={chartType} onChange={(e) => setChartType(e.target.value)} className="border p-2 rounded w-40">
                  <option value="bar">Bar</option>
                  <option value="line">Line</option>
                  <option value="pie">Pie</option>
                  <option value="doughnut">Doughnut</option>
                </select>

                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={use3D} onChange={() => setUse3D((s) => !s)} /> 3D
                </label>
              </div>
            </div>

            <div className="mt-4 flex gap-4">
              <button onClick={handleDownloadPNG} className="px-4 py-2 bg-blue-500 text-white rounded">
                Download PNG
              </button>
              <button onClick={handleDownloadPDF} className="px-4 py-2 bg-green-600 text-white rounded">
                Download PDF
              </button>
              <button onClick={handleSaveHistory} className="px-4 py-2 bg-gray-800 text-white rounded">
                Save History
              </button>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border p-4 bg-white dashboard-chart-capture">
              <div className="text-xl font-semibold mb-2">Monthly Analytics</div>
              <div>{renderChart()}</div>
            </div>

            <div className="rounded-xl border p-4 bg-white">
              <div className="text-xl font-semibold mb-2">3D / Summary</div>
              {chartDataset ? (
                <Plot
                  data={[
                    {
                      x: chartDataset.labels,
                      y: chartDataset.datasets[0].data,
                      z: chartDataset.datasets[0].data.map((_, i) => i),
                      type: "scatter3d",
                      mode: "lines+markers",
                      marker: { size: 4 },
                    },
                  ]}
                  layout={{ autosize: true, margin: { t: 20, b: 20 } }}
                  style={{ width: "100%", height: 360 }}
                  config={{ responsive: true }}
                />
              ) : (
                <p className="text-gray-500">Upload & select axes to display 3D view.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
