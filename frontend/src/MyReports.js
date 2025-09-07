import React, { useState, useEffect } from "react";
import axios from "axios";

function MyReports({ token, currentUserId }) {
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/advanced/my-reports", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyItems(response.data.items);
      setLoading(false);
    } catch (err) {
      setMessage("Error fetching your reports");
      setLoading(false);
    }
  };

  const handleDelete = async (itemId) => {
    try {
      await axios.delete(`http://localhost:5000/api/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyItems(myItems.filter(item => item._id !== itemId));
      setMessage("Item deleted successfully");
    } catch (err) {
      setMessage("Error deleting item");
    }
  };

  if (loading) return <div>Loading your reports...</div>;

  return (
    <div style={{ padding: "20px", background: "white", borderRadius: "8px", margin: "10px" }}>
      <h2>My Reports</h2>
      {message && <p style={{ color: message.includes("Error") ? "red" : "green" }}>{message}</p>}
      
      {myItems.length === 0 ? (
        <p>You haven't reported any items yet.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "15px" }}>
          {myItems.map(item => (
            <div key={item._id} style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px" }}>
              <h3>{item.itemName}</h3>
              <p>{item.description}</p>
              <p>Type: {item.type}</p>
              <p>Location: {item.location}</p>
              <p>Status: {item.claimedBy ? "Claimed" : "Active"}</p>
              <p>Date: {new Date(item.createdAt).toLocaleDateString()}</p>
              
              {item.image && (
                <img 
                  src={`http://localhost:5000/uploads/${item.image}`} 
                  alt={item.itemName}
                  style={{ width: "100%", height: "150px", objectFit: "cover", borderRadius: "4px" }}
                />
              )}
              
              <button 
                onClick={() => handleDelete(item._id)}
                style={{ 
                  marginTop: "10px", 
                  padding: "8px 12px", 
                  background: "#ff4d4d", 
                  color: "white", 
                  border: "none", 
                  borderRadius: "4px", 
                  cursor: "pointer" 
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyReports;