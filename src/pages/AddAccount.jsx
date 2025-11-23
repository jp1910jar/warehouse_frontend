import React, { useState } from "react";
import { motion } from "framer-motion";
import "./AddAccount.css";

const AddAccount = () => {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    state: "",
    phone: "",
    requirements: "",
    customRequirement: "",
    quantity: "",
  });

  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState({ show: false, message: "", type: "" });
  const [imageFile, setImageFile] = useState(null);

  // default requirement options
  const [requirementsList, setRequirementsList] = useState([
    "pen diary",
    "water bottle",
    "combo 99",
    "combo 199",
  ]);

  const states = [
    "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
    "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
    "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
    "Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
    "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura",
    "Uttar Pradesh","Uttarakhand","West Bengal"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 10) return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(formData.phone)) {
      setPopup({ show: true, message: "❌ Phone number must be exactly 10 digits.", type: "error" });
      return;
    }

    let finalRequirement = formData.customRequirement?.trim() || formData.requirements;
    if (!finalRequirement) {
      setPopup({ show: true, message: "❌ Please select or enter a requirement.", type: "error" });
      return;
    }

    // if customRequirement entered, add to dropdown for future use
    if (formData.customRequirement.trim() && !requirementsList.includes(formData.customRequirement.trim())) {
      setRequirementsList([...requirementsList, formData.customRequirement.trim()]);
    }

    setLoading(true);
    setPopup({ show: false, message: "", type: "" });

    try {
      const body = new FormData();
      // append all fields
      Object.entries({
        ...formData,
        requirements: finalRequirement,
      }).forEach(([k, v]) => {
        if (v !== undefined && v !== null) body.append(k, v);
      });

      if (imageFile) body.append("image", imageFile);

      const response = await fetch("http://localhost:5000/api/crm/createCrm", {
        method: "POST",
        body, // FormData — do NOT set Content-Type
      });

      const result = await response.json();

      if (response.ok) {
        setPopup({ show: true, message: "✅ Lead added successfully!", type: "success" });
        setFormData({
          name: "", company: "", email: "", address: "",
          city: "", pincode: "", state: "", phone: "",
          requirements: "", customRequirement: "", quantity: "",
        });
        setImageFile(null);
      } else {
        setPopup({ show: true, message: `❌ Error: ${result.message || "Something went wrong"}`, type: "error" });
      }
    } catch (error) {
      setPopup({ show: true, message: "❌ Failed to connect to server.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const closePopup = () => setPopup({ show: false, message: "", type: "" });

  return (
    <motion.div 
      className="account-container"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <motion.h2 
        className="form-title"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        ➕ Add Account
      </motion.h2>

      <motion.form 
        className="account-form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Row 1: Name & Company */}
        <div className="form-row">
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
          <input type="text" name="company" placeholder="Company" value={formData.company} onChange={handleChange} required />
        </div>

        {/* Row 2: Email & Phone */}
        <div className="form-row">
          <input type="email" name="email" placeholder="E-mail" value={formData.email} onChange={handleChange} required />
          <input type="tel" name="phone" placeholder="Phone (10 digits)" value={formData.phone} onChange={handleChange} required />
        </div>

        {/* Row 3: City & Pincode */}
        <div className="form-row">
          <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
          <input type="text" name="pincode" placeholder="Pincode" value={formData.pincode} onChange={handleChange} required />
        </div>

        {/* Row 4: State & Address */}
        <div className="form-row">
          <select name="state" value={formData.state} onChange={handleChange} required>
            <option value="">-- Select State --</option>
            {states.map((st, idx) => (
              <option key={idx} value={st}>{st}</option>
            ))}
          </select>
          <textarea name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
        </div>

        {/* Row 5: Requirements & Custom Requirement */}
        <div className="form-row">
          <select name="requirements" value={formData.requirements} onChange={handleChange}>
            <option value="">-- Select Requirement --</option>
            {requirementsList.map((req, idx) => (
              <option key={idx} value={req}>{req}</option>
            ))}
          </select>
          <input type="text" name="customRequirement" placeholder="Or enter requirement manually" value={formData.customRequirement} onChange={handleChange} />
        </div>

        {/* Row 6: Quantity */}
        <div className="form-row">
          <input type="number" name="quantity" placeholder="Quantity" value={formData.quantity} onChange={handleChange} required />
        </div>

        {/* Image upload */}
        <div className="form-row">
          <label style={{ fontSize: 13, marginBottom: 6 }}>Upload Image (optional)</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </div>

        {/* Button */}
        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Saving..." : "Add Lead"}
        </button>
      </motion.form>

      {/* Popup */}
      {popup.show && (
        <div className="popup-overlay">
          <div className={`popup-box ${popup.type}`}>
            <p>{popup.message}</p>
            <button onClick={closePopup} className="popup-btn">Close</button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AddAccount;
