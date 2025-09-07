import React, { useState } from "react";
import axios from "axios";

function LostItem({ token, onItemReported }) {
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    dateLost: "",
    location: "",
    image: null
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    if (e.target.name === "image") {
      setForm({ ...form, image: e.target.files[0] });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("itemName", form.itemName);
    formData.append("description", form.description);
    formData.append("dateLost", form.dateLost);
    formData.append("location", form.location);
    if (form.image) formData.append("image", form.image);

    try {
      const res = await axios.post("http://localhost:5000/api/items/lost", formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
      });
      setMessage(res.data.message);
      setForm({ itemName: "", description: "", dateLost: "", location: "", image: null });
      
      // Notify parent to refresh items list
      if (onItemReported) {
        onItemReported();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Error reporting lost item");
    }
  };

  return (
    <div className="form-container">
      <h2>Report Lost Item</h2>
      <form onSubmit={handleSubmit} className="item-form">
        <div className="form-group">
          <input 
            type="text" 
            name="itemName" 
            placeholder="Item Name" 
            value={form.itemName} 
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <textarea 
            name="description" 
            placeholder="Description" 
            value={form.description} 
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Date Lost:</label>
          <input 
            type="date" 
            name="dateLost" 
            value={form.dateLost} 
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <input 
            type="text" 
            name="location" 
            placeholder="Location" 
            value={form.location} 
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Upload Image:</label>
          <input 
            type="file" 
            name="image" 
            accept="image/*" 
            onChange={handleChange} 
          />
        </div>
        <button type="submit" className="form-submit">Report Lost Item</button>
      </form>
      {message && (
        <p className={`message ${message.includes("Error") ? "error" : "success"}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default LostItem;