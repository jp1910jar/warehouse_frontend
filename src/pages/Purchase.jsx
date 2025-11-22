import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Sales.css"; // You can rename to Purchases.css if needed

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [form, setForm] = useState({
    date: "",
    supplier: "",
    productSku: "",
    qty: "",
    mip: "",
  });
  const [editIndex, setEditIndex] = useState(null);

  // 🔹 Fetch purchases
  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/purchases/getPurchases"
        );
        if (res.data.success) {
          setPurchases(res.data.purchases);
        }
      } catch (err) {
        console.error("Error fetching purchases:", err);
      }
    };
    fetchPurchases();
  }, []);

  // 🔹 Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 Handle add / update purchase
  const handleSavePurchase = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editIndex !== null) {
        // Update purchase
        const purchaseId = purchases[editIndex].purchaseId;
        res = await axios.put(
          `http://localhost:5000/api/purchases/updatePurchase/${purchaseId}`,
          form
        );
        if (res.data.success) {
          const updatedPurchases = [...purchases];
          updatedPurchases[editIndex] = res.data.purchase;
          setPurchases(updatedPurchases);
        }
      } else {
        // Create purchase
        res = await axios.post(
          "http://localhost:5000/api/purchases/createPurchase",
          form
        );
        if (res.data.success) {
          setPurchases([...purchases, res.data.purchase]);
        }
      }

      // Reset form
      setForm({ date: "", supplier: "", productSku: "", qty: "", mip: "" });
      setEditIndex(null);
      setShowPopup(false);
    } catch (err) {
      console.error("Error saving purchase:", err);
      alert("Failed to save purchase");
    }
  };

  // 🔹 Handle edit
  const handleEdit = (index) => {
    const purchase = purchases[index];
    setForm({
      date: purchase.date?.slice(0, 10) || "",
      supplier: purchase.supplier,
      productSku: purchase.productSku,
      qty: purchase.qty,
      mip: purchase.mip,
    });
    setEditIndex(index);
    setShowPopup(true);
  };

  // 🔹 Handle delete
  const handleDelete = async (index) => {
    const purchaseId = purchases[index].purchaseId;
    if (!window.confirm("Are you sure you want to delete this purchase?")) return;

    try {
      const res = await axios.delete(
        `http://localhost:5000/api/purchases/deletePurchase/${purchaseId}`
      );
      if (res.data.success) {
        setPurchases(purchases.filter((_, i) => i !== index));
      }
    } catch (err) {
      console.error("Error deleting purchase:", err);
      alert("Failed to delete purchase");
    }
  };

  // 🔹 Totals
  const totalMIP = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.mip) * Number(purchase.qty),
    0
  );

  return (
    <div className="sales-page">
      <div className="sales-inner">
        <div className="sales-header">
          <h1>Purchases Management</h1>
          <button className="add-btn" onClick={() => setShowPopup(true)}>
            + Add Purchase
          </button>
        </div>

        <table className="sales-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Supplier</th>
              <th>Product SKU</th>
              <th>Quantity</th>
              <th>MIP</th>
              <th>Total MIP</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  No purchases recorded
                </td>
              </tr>
            ) : (
              purchases.map((purchase, index) => (
                <tr key={purchase.purchaseId || index}>
                  <td>{purchase.date?.slice(0, 10)}</td>
                  <td>{purchase.supplier}</td>
                  <td>{purchase.productSku}</td>
                  <td>{purchase.qty}</td>
                  <td>₹{Number(purchase.mip).toFixed(2)}</td>
                  <td>₹{(Number(purchase.mip) * Number(purchase.qty)).toFixed(2)}</td>
                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(index)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(index)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {purchases.length > 0 && (
          <div className="totals">
            <p>
              <strong>Total MIP:</strong> ₹{totalMIP.toFixed(2)}
            </p>
          </div>
        )}

        {showPopup && (
          <div className="popup-overlay">
            <div className="popup-card">
              <h2>{editIndex !== null ? "Edit Purchase" : "Add Purchase"}</h2>
              <form onSubmit={handleSavePurchase}>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="supplier"
                  placeholder="Supplier Name"
                  value={form.supplier}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="productSku"
                  placeholder="Product SKU"
                  value={form.productSku}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  name="qty"
                  placeholder="Quantity"
                  value={form.qty}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  name="mip"
                  placeholder="MIP"
                  value={form.mip}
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
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
