import React, { useState, useEffect } from "react";
import axios from "axios";

const ItemsList = ({ token, currentUserId, refreshTrigger, searchTerm, categoryFilter }) => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [claimMessage, setClaimMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchItems();
  }, [refreshTrigger]);

  useEffect(() => {
    filterItems();
  }, [items, searchTerm, categoryFilter]);

  const fetchItems = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/items", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = response.data;
      if (response.status === 200) {
        setItems(data.items);
      } else {
        setError("Failed to fetch items");
      }
    } catch (err) {
      setError("Error fetching items");
      console.error("Fetch error:", err);
    }
  };

  const filterItems = () => {
    let filtered = items;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(item => item.type === categoryFilter);
    }
    
    setFilteredItems(filtered);
  };

  const handleDelete = async (itemId) => {
    try {
      const response = await axios.delete(`http://localhost:5000/api/items/${itemId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const data = response.data;
      
      if (response.status === 200) {
        // Remove the deleted item from the list
        setItems(items.filter(item => item._id !== itemId));
        setClaimMessage("Item deleted successfully");
        setTimeout(() => setClaimMessage(""), 3000);
      } else {
        setError(data.message || "Failed to delete item");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error deleting item");
      setTimeout(() => setError(""), 3000);
      console.error("Delete error:", err);
    }
  };

  const handleClaim = async (itemId) => {
    try {
      // FIXED: Proper axios.post syntax with empty data object and config as third parameter
      const response = await axios.post(
        `http://localhost:5000/api/items/${itemId}/claim`,
        {}, // Empty data object
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      const data = response.data;
      
      if (response.status === 200) {
        setClaimMessage("Keeper has been messaged successfully!");
        setTimeout(() => setClaimMessage(""), 3000);
        
        // Refresh the items list to show the claimed status
        fetchItems();
      } else {
        setError(data.message || "Failed to claim item");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error claiming item");
      setTimeout(() => setError(""), 3000);
      console.error("Claim error:", err.response?.data || err);
    }
  };

  return (
    <div className="items-list-container">
      <h2>All Lost & Found Items</h2>
      
      {claimMessage && (
        <div className="alert alert-success">
          {claimMessage}
        </div>
      )}
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      <div className="items-grid">
        {filteredItems.map(item => (
          <div key={item._id} className="item-card">
            {item.image && (
              <img 
                src={`http://localhost:5000/uploads/${item.image}`} 
                alt={item.itemName}
                className="item-image"
              />
            )}
            
            <h3>{item.itemName}</h3>
            <p>{item.description}</p>
            <p>Type: {item.type}</p>
            <p>Location: {item.location}</p>
            <p>Reported by: {item.reportedBy?.name}</p>
            
            {item.type === "lost" && item.dateLost && (
              <p>Date Lost: {new Date(item.dateLost).toLocaleDateString()}</p>
            )}
            
            {item.type === "found" && item.dateFound && (
              <p>Date Found: {new Date(item.dateFound).toLocaleDateString()}</p>
            )}
            
            {item.claimedBy && (
              <p className="claimed">Claimed by: {item.claimedBy.name}</p>
            )}
            
            <div className="item-actions">
              {/* Only show delete button if current user is the reporter */}
              {item.reportedBy && item.reportedBy._id === currentUserId && (
                <button 
                  onClick={() => handleDelete(item._id)}
                  className="btn-delete"
                >
                  Delete
                </button>
              )}
              
              {/* Show claim button for found items that aren't claimed yet */}
              {item.type === "found" && !item.claimedBy && (
                <button 
                  onClick={() => handleClaim(item._id)}
                  className="btn-claim"
                >
                  Claim Item
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItemsList;