import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import "./Expenses.css";

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editId, setEditId] = useState(null); // 🔹 Track MongoDB _id for editing

  const [form, setForm] = useState({
    type: "recurring",
    category: "",
    amount: "",
    date: "",
    paidTo: "",
  });

  const [nonRecurringCategories, setNonRecurringCategories] = useState([]);

  // 🔹 Load expenses from backend
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/expenses");
      setExpenses(res.data);
    } catch (err) {
      console.error("Error fetching expenses:", err);
    }
  };

  // 🔹 Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 Handle save (Add or Update)
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        // Update existing expense
        await axios.put(`http://localhost:5000/api/expenses/${editId}`, form);
      } else {
        // Add new expense
        const res = await axios.post("http://localhost:5000/api/expenses", form);

        // Add new non-recurring category dynamically
        if (
          res.data.type === "nonrecurring" &&
          res.data.category &&
          !nonRecurringCategories.includes(res.data.category)
        ) {
          setNonRecurringCategories([...nonRecurringCategories, res.data.category]);
        }
      }

      // Refresh list
      fetchExpenses();

      // Reset form
      setForm({ type: "recurring", category: "", amount: "", date: "", paidTo: "" });
      setEditIndex(null);
      setEditId(null);
      setShowPopup(false);
    } catch (err) {
      console.error("Error saving expense:", err);
    }
  };

  // 🔹 Handle edit
  const handleEdit = (index, id) => {
    setForm({
      type: expenses[index].type,
      category: expenses[index].category,
      amount: expenses[index].amount,
      date: expenses[index].date.split("T")[0], // format date
      paidTo: expenses[index].paidTo || "",
    });
    setEditIndex(index);
    setEditId(id);
    setShowPopup(true);
  };

  // 🔹 Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      console.error("Error deleting expense:", err);
    }
  };

  // 🔹 Total
  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="expenses-page">
      <div className="expenses-inner">
        <div className="expenses-header">
          <h1>Expenses Management</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="add-btn"
            onClick={() => setShowPopup(true)}
          >
            + Add Expense
          </motion.button>
        </div>

        <table className="expenses-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No expenses recorded
                </td>
              </tr>
            ) : (
              expenses.map((exp, index) => (
                <motion.tr
                  key={exp._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <td>{exp.date.split("T")[0]}</td>
                  <td>{exp.type === "recurring" ? "Recurring" : "Non-Recurring"}</td>
                  <td>{exp.category}</td>
                  <td>₹{Number(exp.amount).toFixed(2)}</td>
                  <td>
                    <button className="edit-btn" onClick={() => handleEdit(index, exp._id)}>
                      Edit
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(exp._id)}>
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>

        {expenses.length > 0 && (
          <motion.div
            className="totals"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p>
              <strong>Total Expenses:</strong> ₹{totalExpense.toFixed(2)}
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {showPopup && (
            <motion.div
              className="popup-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="popup-card"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h2>{editIndex !== null ? "Edit Expense" : "Add Expense"}</h2>
                <form onSubmit={handleSave}>
                  <select name="type" value={form.type} onChange={handleChange}>
                    <option value="recurring">Recurring</option>
                    <option value="nonrecurring">Non-Recurring</option>
                  </select>

                  {/* Recurring Categories */}
                  {form.type === "recurring" ? (
                    <>
                      <select
                        name="category"
                        value={
                          ["Salary", "Rent", "Electricity Bill"].includes(form.category)
                            ? form.category
                            : "custom"
                        }
                        onChange={handleChange}
                      >
                        <option value="">Select Category</option>
                        <option value="Salary">Salary</option>
                        <option value="Rent">Rent</option>
                        <option value="Electricity Bill">Electricity Bill</option>
                        <option value="custom">➕ Add Custom</option>
                      </select>

                      {form.category === "custom" && (
                        <input
                          type="text"
                          name="category"
                          placeholder="Enter Custom Category"
                          value={
                            ["Salary", "Rent", "Electricity Bill"].includes(form.category)
                              ? ""
                              : form.category
                          }
                          onChange={handleChange}
                        />
                      )}

                      {/* Extra input only if Salary selected */}
                      {form.category === "Salary" && (
                        <input
                          type="text"
                          name="paidTo"
                          placeholder="Enter Employee Name"
                          value={form.paidTo}
                          onChange={handleChange}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <select
                        name="category"
                        value={
                          nonRecurringCategories.includes(form.category)
                            ? form.category
                            : "new"
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "new") {
                            setForm({ ...form, category: "" });
                          } else {
                            setForm({ ...form, category: value });
                          }
                        }}
                      >
                        <option value="">Select Category</option>
                        {nonRecurringCategories.map((cat, i) => (
                          <option key={i} value={cat}>
                            {cat}
                          </option>
                        ))}
                        <option value="new">➕ Add New</option>
                      </select>

                      {/* Show text input if adding new */}
                      {(!form.category ||
                        !nonRecurringCategories.includes(form.category)) && (
                        <input
                          type="text"
                          name="category"
                          placeholder="Enter New Category"
                          value={form.category}
                          onChange={handleChange}
                        />
                      )}
                    </>
                  )}

                  <input
                    type="number"
                    name="amount"
                    placeholder="Amount"
                    value={form.amount}
                    onChange={handleChange}
                  />
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />

                  <div className="popup-actions">
                    <button type="submit" className="save-btn">
                      Save
                    </button>
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => {
                        setShowPopup(false);
                        setEditIndex(null);
                        setEditId(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
