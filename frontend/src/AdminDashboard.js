import React, { useState, useEffect } from "react";
import axios from "axios";

function AdminDashboard({ token }) {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAllItems();
  }, []);

  const fetchAllItems = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/items", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllItems(response.data.items);
      setLoading(false);
    } catch (err) {
      setMessage("Error fetching items: " + (err.response?.data?.message || err.message));
      setLoading(false);
      console.error("Fetch items error:", err.response?.data || err);
    }
  };

  const handleAdminDelete = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item as admin?")) {
      return;
    }

    try {
      // CORRECT ENDPOINT: /api/advanced/admin/:id
      const response = await axios.delete(`http://localhost:5000/api/advanced/admin/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMessage(response.data.message);
      // Remove the deleted item from the list
      setAllItems(allItems.filter(item => item._id !== itemId));
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      // More detailed error message
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          "Failed to delete item. Please check the console for details.";
      setMessage("Error: " + errorMessage);
      setTimeout(() => setMessage(""), 3000);
      console.error("Admin delete error:", err.response?.data || err);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setMessage("ID copied to clipboard!");
    setTimeout(() => setMessage(""), 2000);
  };

  if (loading) return <div className="loading">Loading admin dashboard...</div>;

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      <p>View all items with their IDs and manage content</p>
      
      {message && (
        <div className={`alert ${message.includes("Error") ? "alert-error" : "alert-success"}`}>
          {message}
        </div>
      )}

      <div className="admin-items-grid">
        {allItems.map(item => (
          <div key={item._id} className="admin-item-card">
            <div className="item-id-section">
              <strong>ID: </strong>
              <span 
                className="item-id" 
                onClick={() => copyToClipboard(item._id)}
                title="Click to copy ID"
              >
                {item._id}
              </span>
              <button 
                onClick={() => copyToClipboard(item._id)}
                className="copy-btn"
                title="Copy ID"
              >
                📋
              </button>
            </div>

            {item.image && (
              <img 
                src={`http://localhost:5000/uploads/${item.image}`} 
                alt={item.itemName}
                className="item-image"
              />
            )}
            
            <h3>{item.itemName}</h3>
            <p><strong>Type:</strong> {item.type}</p>
            <p><strong>Description:</strong> {item.description}</p>
            <p><strong>Location:</strong> {item.location}</p>
            <p><strong>Reported by:</strong> {item.reportedBy?.name}</p>
            
            {item.type === "lost" && item.dateLost && (
              <p><strong>Date Lost:</strong> {new Date(item.dateLost).toLocaleDateString()}</p>
            )}
            
            {item.type === "found" && item.dateFound && (
              <p><strong>Date Found:</strong> {new Date(item.dateFound).toLocaleDateString()}</p>
            )}
            
            {item.claimedBy && (
              <p className="claimed"><strong>Claimed by:</strong> {item.claimedBy.name}</p>
            )}
            
            <p><strong>Created:</strong> {new Date(item.createdAt).toLocaleString()}</p>

            <div className="admin-item-actions">
              <button 
                onClick={() => handleAdminDelete(item._id)}
                className="btn-delete"
              >
                Delete as Admin
              </button>
            </div>
          </div>
        ))}
      </div>

      {allItems.length === 0 && !loading && (
        <p>No items found in the system.</p>
      )}
    </div>
  );
}

export default AdminDashboard;