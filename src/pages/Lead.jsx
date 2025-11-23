import React, { useEffect, useState } from "react";
import "./Lead.css";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [editLead, setEditLead] = useState(null);
  const [updateData, setUpdateData] = useState({});
  const [updateImage, setUpdateImage] = useState(null);
  const [popup, setPopup] = useState({ show: false, message: "", type: "" });
  const [expandedRowIds, setExpandedRowIds] = useState(new Set());
  const [openMenuRowId, setOpenMenuRowId] = useState(null);

  // Fetch leads
  const fetchLeads = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/crm/getCrmLead");
      const data = await res.json();

      const leadsWithStatus = data.map((lead) => ({
        ...lead,
        status: lead.status || "Not Contacted",
      }));

      setLeads(leadsWithStatus);
    } catch (err) {
      console.error("Error fetching leads:", err);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Delete lead
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/crm/deleteCrm/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setPopup({ show: true, message: "Lead deleted successfully!", type: "success" });
      fetchLeads();
    } catch {
      setPopup({ show: true, message: "Failed to delete lead", type: "error" });
    }
  };

  // Convert lead → deal
  const handleConvert = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/crm/updateType/${id}`, {
        method: "PUT",
      });
      if (!res.ok) throw new Error();
      setPopup({ show: true, message: "Lead converted to deal!", type: "success" });
      fetchLeads();
      // notify deals (if you have global state you can replace with event)
      window.dispatchEvent(new Event("crm-converted"));
    } catch {
      setPopup({ show: true, message: "Failed to convert lead", type: "error" });
    }
  };

  // Open edit
  const handleEdit = (lead) => {
    setEditLead(lead);
    setUpdateData({});
    setUpdateImage(null);
  };

  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateImage = (e) => {
    setUpdateImage(e.target.files?.[0] || null);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      // build FormData to allow optional image replace
      const fd = new FormData();
      // include only changed fields
      Object.entries(updateData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(k, v);
      });
      // ensure status preserved if not changed
      if (!updateData.status && editLead?.status) fd.append("status", editLead.status);

      if (updateImage) fd.append("image", updateImage);

      const id = editLead._id || editLead.id;
      const res = await fetch(`http://localhost:5000/api/crm/updateCrm/${id}`, {
        method: "PUT",
        body: fd, // multipart
      });
      if (!res.ok) throw new Error();
      setPopup({ show: true, message: "Lead updated successfully!", type: "success" });
      setEditLead(null);
      fetchLeads();
    } catch {
      setPopup({ show: true, message: "Failed to update lead", type: "error" });
    }
  };

  return (
    <div className="leads-container">
      <div className="leads-toolbar">
        <h2 className="leads-heading">Leads</h2>
      </div>

      <div className="table-wrapper">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Company</th>
              <th>Email</th>
              <th>Phone</th>
              <th>City</th>
              <th>Details</th>
              <th>Quantity</th>
              <th>Requirement</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {leads.length > 0 ? (
              leads.map((lead) => {
                const id = lead._id || lead.id;
                return (
                  <tr key={id}>
                    <td style={{ width: 80, textAlign: "center" }}>
                      {lead.image ? (
                        <img
                          src={`http://localhost:5000/uploads/${lead.image}`}
                          alt="thumb"
                          style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6 }}
                        />
                      ) : (
                        <span style={{ fontSize: 12, color: "#777" }}>No Image</span>
                      )}
                    </td>
                    <td>{lead.name}</td>
                    <td>{lead.company}</td>
                    <td>{lead.email}</td>
                    <td>{lead.phone}</td>
                    <td>{lead.city}</td>
                    <td>
                      {expandedRowIds.has(id) ? (
                        <div className="details">
                          <div><strong>State:</strong> {lead.state || "-"}</div>
                          <div><strong>Pincode:</strong> {lead.pincode || "-"}</div>
                          <div><strong>Address:</strong> {lead.address || "-"}</div>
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

                    <td>{lead.quantity !== undefined ? lead.quantity : "-"}</td>

                    <td>{lead.requirements || lead.requirement || "-"}</td>
                    <td>
                      <select
                        className={`status-dropdown ${lead.status === "Junk Lead" ? "junk" : ""}`}
                        value={lead.status || "Not Contacted"}
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          setLeads((prev) =>
                            prev.map((l) =>
                              (l._id || l.id) === id ? { ...l, status: newStatus } : l
                            )
                          );
                          setUpdateData((prev) => ({ ...prev, status: newStatus }));
                        }}
                      >
                        <option>Attempted to Contact</option>
                        <option>Contact in Future</option>
                        <option>Contacted</option>
                        <option className="junk-option">Junk Lead</option>
                        <option>Lost Lead</option>
                        <option>Not Contacted</option>
                        <option>Pre-Qualified</option>
                        <option>Not Qualified</option>
                      </select>
                    </td>

                    <td>
                      <div className="kebab-menu-container">
                        <button
                          type="button"
                          className="kebab-btn"
                          onClick={() =>
                            setOpenMenuRowId((prev) => (prev === id ? null : id))
                          }
                          aria-label="Actions"
                        >
                          ⋮
                        </button>
                        {openMenuRowId === id && (
                          <div className="kebab-dropdown">
                            <button onClick={() => handleEdit(lead)} className="update-btn">Update</button>
                            <button onClick={() => handleDelete(id)} className="delete-btn">Delete</button>
                            <button
                              onClick={() => handleConvert(id)}
                              disabled={lead.converted}
                              className={`convert-btn ${lead.converted ? "disabled" : ""}`}
                            >
                              {lead.converted ? "Converted" : "Convert"}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="11" className="no-leads">No Leads Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editLead && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>Update Lead (ID: {editLead._id || editLead.id})</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input type="text" name="name" defaultValue={editLead.name} onChange={handleUpdateChange} />
              <input type="text" name="company" defaultValue={editLead.company} onChange={handleUpdateChange} />
              <input type="email" name="email" defaultValue={editLead.email} onChange={handleUpdateChange} />
              <input type="tel" name="phone" defaultValue={editLead.phone} onChange={handleUpdateChange} />
              <input type="text" name="city" defaultValue={editLead.city} onChange={handleUpdateChange} />
              <input type="text" name="state" defaultValue={editLead.state} onChange={handleUpdateChange} />
              <input type="text" name="pincode" defaultValue={editLead.pincode} onChange={handleUpdateChange} />
              <textarea name="address" defaultValue={editLead.address} onChange={handleUpdateChange} />

              <label style={{ fontSize: 13 }}>Replace Image (optional)</label>
              <input type="file" accept="image/*" onChange={handleUpdateImage} />

              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <button type="submit" className="submit-btn">Save</button>
                <button type="button" onClick={() => setEditLead(null)} className="cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup messages */}
      {popup.show && (
        <div className="popup-overlay">
          <div className={`popup-box ${popup.type}`}>
            <p>{popup.message}</p>
            <button onClick={() => setPopup({ show: false, message: "", type: "" })}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
