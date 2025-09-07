import React, { useState } from "react";
import axios from "axios";

function AdminTools({ token }) {
  const [itemId, setItemId] = useState("");
  const [message, setMessage] = useState("");

  const handleAdminDelete = async () => {
    if (!itemId) {
      setMessage("Please enter an item ID");
      return;
    }

    try {
      const response = await axios.delete(`http://localhost:5000/api/advanced/admin/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(response.data.message);
      setItemId("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Error deleting item");
    }
  };

  return (
    <div style={{ padding: "20px", background: "white", borderRadius: "8px", margin: "10px" }}>
      <h2>Admin Tools</h2>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <input
          type="text"
          placeholder="Enter Item ID to delete"
          value={itemId}
          onChange={(e) => setItemId(e.target.value)}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
        />
        <button 
          onClick={handleAdminDelete}
          style={{ 
            padding: "8px 12px", 
            background: "#dc3545", 
            color: "white", 
            border: "none", 
            borderRadius: "4px", 
            cursor: "pointer" 
          }}
        >
          Admin Delete
        </button>
      </div>
      {message && <p style={{ color: message.includes("Error") ? "red" : "green", marginTop: "10px" }}>{message}</p>}
    </div>
  );
}

export default AdminTools;