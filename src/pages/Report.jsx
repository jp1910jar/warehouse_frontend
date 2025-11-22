import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "./Report.css";

const Report = () => {
  const [quarter, setQuarter] = useState("");
  const [year, setYear] = useState("");
  const [salesData, setSalesData] = useState([]);
  const [stockData, setStockData] = useState([]);

  const years = [2023, 2024, 2025];
  const quarters = ["Q1", "Q2", "Q3", "Q4"];

  // Fetch Sales Data
  useEffect(() => {
    const fetchSales = async () => {
      try {
        let url = "http://localhost:5000/api/report/sales";
        const params = [];
        if (year) params.push(`year=${year}`);
        if (quarter) params.push(`quarter=${quarter}`);
        if (params.length) url += "?" + params.join("&");

        const res = await fetch(url);
        const data = await res.json();
        console.log("Sales data:", data);
        setSalesData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching sales:", err);
      }
    };
    fetchSales();
  }, [year, quarter]);

  // Fetch Stock Data
  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/report/stock");
        const data = await res.json();
        console.log("Stock data:", data);
        setStockData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching stock:", err);
      }
    };
    fetchStock();
  }, []);

  // KPI calculations
  const totalSales = salesData.reduce(
    (sum, r) => sum + (r.totalSales || 0),
    0
  );
  const grossProfit = salesData.reduce(
    (sum, r) => sum + (r.totalProfit || 0),
    0
  );
  const netProfit = Math.round(grossProfit * 0.9);

  const handleResetFilters = () => {
    setQuarter("");
    setYear("");
  };

  const handlePrint = () => {
    window.print();
  };

  const exportToCSV = (data, filename) => {
    if (!data.length) return;
    const csvRows = [];
    const headers = Object.keys(data[0]);
    csvRows.push(headers.join(","));
    data.forEach((row) => {
      const values = Object.values(row).map((val) => `"${val ?? ""}"`);
      csvRows.push(values.join(","));
    });
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", filename);
    a.click();
  };

  return (
    <motion.div
      className="report-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <motion.h1
        className="report-title"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        📊 Reports & Analytics
      </motion.h1>

      {/* Filters */}
      <motion.div
        className="filters"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select value={quarter} onChange={(e) => setQuarter(e.target.value)}>
          <option value="">All Quarters</option>
          {quarters.map((q, idx) => (
            <option key={idx} value={q}>
              {q}
            </option>
          ))}
        </select>

        <div className="filters-actions">
          <motion.button
            className="btn-muted"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleResetFilters}
          >
            Reset
          </motion.button>
          <motion.button
            className="btn-outline"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrint}
          >
            Print
          </motion.button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        className="kpi-grid"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <div className="kpi-card">
          <div className="kpi-title">Total Sales</div>
          <div className="kpi-value">
            ₹{totalSales?.toLocaleString() || 0}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Gross Profit</div>
          <div className="kpi-value">
            ₹{grossProfit?.toLocaleString() || 0}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Net Profit</div>
          <div className="kpi-value">
            ₹{netProfit?.toLocaleString() || 0}
          </div>
        </div>
      </motion.div>

      {/* Sales Summary */}
      <motion.div
        className="table-section"
        initial={{ x: -50, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-header">
          <h2>💰 Sales Summary</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => exportToCSV(salesData, "sales_summary.csv")}
            className="export-btn"
          >
            Export CSV
          </motion.button>
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Year</th>
              <th>Month</th>
              <th>Product</th>
              <th>Total Sales</th>
              <th>Gross Profit</th>
              <th>Net Profit</th>
            </tr>
          </thead>
          <tbody>
            {salesData.length > 0 ? (
              salesData.map((row, idx) => (
                <motion.tr
                  key={idx}
                  whileHover={{ scale: 1.02, backgroundColor: "#f9f9ff" }}
                >
                  <td>{row.year || "-"}</td>
                  <td>{row.month || "-"}</td>
                  <td>{row.product || "-"}</td>
                  <td>₹{row.totalSales?.toLocaleString() || 0}</td>
                  <td>₹{row.totalProfit?.toLocaleString() || 0}</td>
                  <td>
                    ₹{Math.round(row.totalProfit * 0.9 || 0).toLocaleString()}
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No sales data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* Stock Movement */}
      <motion.div
        className="table-section"
        initial={{ x: 50, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-header">
          <h2>📦 Stock Movement</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => exportToCSV(stockData, "stock_movement.csv")}
            className="export-btn"
          >
            Export CSV
          </motion.button>
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Stock In</th>
              <th>Purchase</th>
              <th>Sale</th>
            </tr>
          </thead>
          <tbody>
            {stockData.length > 0 ? (
              stockData.map((row, idx) => (
                <motion.tr
                  key={idx}
                  whileHover={{ scale: 1.02, backgroundColor: "#f9f9ff" }}
                >
                  <td>{row.product || "-"}</td>
                  <td>{row.stockIn ?? 0}</td>
                  <td>{row.purchase ?? 0}</td>
                  <td>{row.sale ?? 0}</td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No stock data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
};

export default Report;
 