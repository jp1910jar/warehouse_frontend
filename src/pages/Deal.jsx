import React, { useEffect, useState } from "react";
import "./Deal.css";

const Deals = () => {
  const [deals, setDeals] = useState([]);
  const [editDeal, setEditDeal] = useState(null);
  const [updateData, setUpdateData] = useState({});
  const [updateImage, setUpdateImage] = useState(null);
  const [popup, setPopup] = useState({ show: false, message: "", type: "" });
  const [expandedRowIds, setExpandedRowIds] = useState(new Set());
  const [openMenuRowId, setOpenMenuRowId] = useState(null);

  // Fetch deals
  const fetchDeals = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/crm/getCrmDeal");
      const data = await res.json();

      const normalizedDeals = data.map((d) => ({
        ...d,
        dealStatus: d.dealStatus || "qualified",
      }));

      setDeals(normalizedDeals);
    } catch (err) {
      console.error("Error fetching deals:", err);
    }
  };

  useEffect(() => {
    fetchDeals();

    // optional: listen for convert event to refresh
    const handler = () => fetchDeals();
    window.addEventListener("crm-converted", handler);
    return () => window.removeEventListener("crm-converted", handler);
  }, []);

  // Delete deal
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/crm/deleteCrm/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setPopup({ show: true, message: "Deal deleted successfully!", type: "success" });
      fetchDeals();
    } catch {
      setPopup({ show: true, message: "Failed to delete deal", type: "error" });
    }
  };

  // Open update popup
  const handleEdit = (deal) => {
    setEditDeal({ ...deal, dealStatus: deal.dealStatus || "qualified" });
    setUpdateData({});
    setUpdateImage(null);
  };

  // Handle input change in update form
  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateImage = (e) => {
    setUpdateImage(e.target.files?.[0] || null);
  };

  // Submit update (send only changed fields + dealStatus)
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    if (!editDeal) return;

    try {
      const fd = new FormData();
      Object.entries(updateData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(k, v);
      });

      // ensure dealStatus present
      fd.append("dealStatus", editDeal.dealStatus || "qualified");

      if (updateImage) fd.append("image", updateImage);

      const id = editDeal._id || editDeal.id;
      const res = await fetch(`http://localhost:5000/api/crm/updateCrm/${id}`, {
        method: "PUT",
        body: fd,
      });

      if (!res.ok) throw new Error();
      setPopup({ show: true, message: "Deal updated successfully!", type: "success" });
      setEditDeal(null);
      fetchDeals();
    } catch {
      setPopup({ show: true, message: "Failed to update deal", type: "error" });
    }
  };

  return (
    <div className="deals-container">
      <h2 className="deals-heading">Deals Page</h2>
      <table className="deals-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Company</th>
            <th>Email</th>
            <th>Phone</th>
            <th>City</th>
            <th>Details</th>
            <th>Requirement</th>
            <th>Deal Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {deals.length > 0 ? (
            deals.map((deal) => {
              const id = deal._id || deal.id;
              return (
                <tr key={id}>
                  <td style={{ width: 80, textAlign: "center" }}>
                    {deal.image ? (
                      <img
                        src={`http://localhost:5000/uploads/${deal.image}`}
                        alt="thumb"
                        style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6 }}
                      />
                    ) : (
                      <span style={{ fontSize: 12, color: "#777" }}>No Image</span>
                    )}
                  </td>
                  <td>{deal.name}</td>
                  <td>{deal.company}</td>
                  <td>{deal.email}</td>
                  <td>{deal.phone}</td>
                  <td>{deal.city}</td>
                  <td>
                    {expandedRowIds.has(id) ? (
                      <div className="details">
                        <div><strong>State:</strong> {deal.state || "-"}</div>
                        <div><strong>Pincode:</strong> {deal.pincode || "-"}</div>
                        <div><strong>Address:</strong> {deal.address || "-"}</div>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => {
                            const next = new Set(expandedRowIds);
                            next.delete(id);
                            setExpandedRowIds(next);
                          }}
                        >
                          Hide
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => {
                          const next = new Set(expandedRowIds);
                          next.add(id);
                          setExpandedRowIds(next);
                        }}
                      >
                        View more
                      </button>
                    )}
                  </td>
                  <td>{deal.requirements || deal.requirement || "-"}</td>
                  <td>
                    <select
                      className={`status-dropdown ${deal.dealStatus === "Junk Lead" ? "junk" : ""}`}
                      value={deal.dealStatus || "qualified"}
                      onChange={(e) => {
                        const newDealStatus = e.target.value;
                        setDeals((prev) =>
                          prev.map((d) =>
                            (d._id || d.id) === id ? { ...d, dealStatus: newDealStatus } : d
                          )
                        );
                        if (editDeal && (editDeal._id || editDeal.id) === id) {
                          setEditDeal((prev) => ({ ...prev, dealStatus: newDealStatus }));
                        }
                      }}
                    >
                      <option>qualified</option>
                      <option>not qualified</option>
                      <option>contact in future</option>
                      <option>lost deal</option>
                    </select>
                  </td>
                  <td>
                    <div className="kebab-menu-container">
                      <button
                        type="button"
                        className="kebab-btn"
                        onClick={() => setOpenMenuRowId((prev) => (prev === id ? null : id))}
                        aria-label="Actions"
                      >
                        ⋮
                      </button>
                      {openMenuRowId === id && (
                        <div className="kebab-dropdown">
                          <button onClick={() => handleEdit(deal)} className="update-btn">Update</button>
                          <button onClick={() => handleDelete(id)} className="delete-btn">Delete</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="11" className="no-deals">
                No Deals Found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Update Form Modal */}
      {editDeal && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>Update Deal (ID: {editDeal._id || editDeal.id})</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input type="text" name="name" defaultValue={editDeal.name} onChange={handleUpdateChange} />
              <input type="text" name="company" defaultValue={editDeal.company} onChange={handleUpdateChange} />
              <input type="email" name="email" defaultValue={editDeal.email} onChange={handleUpdateChange} />
              <input type="tel" name="phone" defaultValue={editDeal.phone} onChange={handleUpdateChange} />
              <input type="text" name="city" defaultValue={editDeal.city} onChange={handleUpdateChange} />
              <input type="text" name="state" defaultValue={editDeal.state} onChange={handleUpdateChange} />
              <input type="text" name="pincode" defaultValue={editDeal.pincode} onChange={handleUpdateChange} />
              <textarea name="address" defaultValue={editDeal.address} onChange={handleUpdateChange} />

              <label style={{ fontSize: 13 }}>Replace Image (optional)</label>
              <input type="file" accept="image/*" onChange={handleUpdateImage} />

              <select
                value={editDeal.dealStatus || "qualified"}
                onChange={(e) =>
                  setEditDeal((prev) => ({ ...prev, dealStatus: e.target.value }))
                }
              >
                <option>qualified</option>
                <option>not qualified</option>
                <option>contact in future</option>
                <option>lost deal</option>
              </select>

              <div className="form-actions">
                <button type="submit" className="submit-btn">Save</button>
                <button type="button" onClick={() => setEditDeal(null)} className="cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Message */}
      {popup.show && (
        <div className="popup-overlay">
          <div className={`popup-box ${popup.type}`}>
            <p>{popup.message}</p>
            <button onClick={() => setPopup({ show: false, message: "", type: "" })}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Inline Popup CSS */}
      <style>{`
        .popup-overlay {
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 100%;
          background: rgba(0,0,0,0.4);
          display: flex; justify-content: center; align-items: center;
          z-index: 1000;
        }
        .popup-box {
          background: white;
          padding: 20px;
          border-radius: 8px;
          width: 400px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0px 4px 10px rgba(0,0,0,0.3);
        }
        .popup-box.success { border: 2px solid green; color: green; }
        .popup-box.error { border: 2px solid red; color: red; }
        .popup-box form input,
        .popup-box form textarea,
        .popup-box form select {
          display: block;
          width: 100%;
          margin-bottom: 10px;
          padding: 8px;
        }
        .form-actions {
          display: flex;
          justify-content: space-between;
        }
      `}</style>
    </div>
  );
};

export default Deals;
