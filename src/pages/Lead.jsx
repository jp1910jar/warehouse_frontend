import React, { useEffect, useState } from "react";
import "./Lead.css";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [editLead, setEditLead] = useState(null);
  const [updateData, setUpdateData] = useState({});
  const [popup, setPopup] = useState({ show: false, message: "", type: "" });
  const [expandedRowIds, setExpandedRowIds] = useState(new Set());
  const [openMenuRowId, setOpenMenuRowId] = useState(null);

  // Fetch leads
  const fetchLeads = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/crm/getCrmLead");
      const data = await res.json();
      console.log("Fetched leads:", data); // Check quantity here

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
    } catch {
      setPopup({ show: true, message: "Failed to convert lead", type: "error" });
    }
  };

  // Open edit
  const handleEdit = (lead) => {
    setEditLead(lead);
    setUpdateData({});
  };

  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...updateData,
        status: updateData.status || editLead.status,
      };
      const res = await fetch(`http://localhost:5000/api/crm/updateCrm/${editLead.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
              <th>Name</th>
              <th>Company</th>
              <th>Email</th>
              <th>Phone</th>
              <th>City</th>
              <th>Details</th>
              <th>Quantity</th> {/* NEW COLUMN */}
              <th>Requirement</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {leads.length > 0 ? (
              leads.map((lead) => (
                <tr key={lead._id || lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.company}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.city}</td>
                  <td>
                    {expandedRowIds.has(lead._id || lead.id) ? (
                      <div className="details">
                        <div><strong>State:</strong> {lead.state || "-"}</div>
                        <div><strong>Pincode:</strong> {lead.pincode || "-"}</div>
                        <div><strong>Address:</strong> {lead.address || "-"}</div>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => {
                            const id = lead._id || lead.id;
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
                          const id = lead._id || lead.id;
                          const next = new Set(expandedRowIds);
                          next.add(id);
                          setExpandedRowIds(next);
                        }}
                      >
                        View more
                      </button>
                    )}
                  </td>

                  <td>{lead.quantity !== undefined ? lead.quantity : "-"}</td> {/* NEW */}

                  <td>{lead.requirements || lead.requirement || "-"}</td>
                  <td>
                    <select
                      className={`status-dropdown ${lead.status === "Junk Lead" ? "junk" : ""}`}
                      value={lead.status || "Not Contacted"}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        setLeads((prev) =>
                          prev.map((l) =>
                            (l._id || l.id) === (lead._id || lead.id)
                              ? { ...l, status: newStatus }
                              : l
                          )
                        );
                        setUpdateData((prev) => ({
                          ...prev,
                          status: newStatus,
                        }));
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
                          setOpenMenuRowId((prev) => (prev === (lead._id || lead.id) ? null : (lead._id || lead.id)))
                        }
                        aria-label="Actions"
                      >
                        ⋮
                      </button>
                      {openMenuRowId === (lead._id || lead.id) && (
                        <div className="kebab-dropdown">
                          <button onClick={() => handleEdit(lead)} className="update-btn">Update</button>
                          <button onClick={() => handleDelete(lead.id)} className="delete-btn">Delete</button>
                          <button
                            onClick={() => handleConvert(lead.id)}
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
              ))
            ) : (
              <tr>
                <td colSpan="10" className="no-leads">No Leads Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
