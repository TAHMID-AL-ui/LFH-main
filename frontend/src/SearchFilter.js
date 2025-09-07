import React, { useState } from "react";

function SearchFilter({ onSearch, onCategoryFilter }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    onCategoryFilter(value);
  };

  return (
    <div style={{ 
      padding: "15px", 
      background: "white", 
      borderRadius: "8px", 
      margin: "10px", 
      display: "flex", 
      gap: "15px", 
      alignItems: "center",
      flexWrap: "wrap" 
    }}>
      <div>
        <input
          type="text"
          placeholder="Search items..."
          value={searchTerm}
          onChange={handleSearchChange}
          style={{ 
            padding: "8px", 
            border: "1px solid #ddd", 
            borderRadius: "4px", 
            width: "200px" 
          }}
        />
      </div>
      
      <div>
        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          style={{ 
            padding: "8px", 
            border: "1px solid #ddd", 
            borderRadius: "4px" 
          }}
        >
          <option value="all">All Categories</option>
          <option value="lost">Lost Items</option>
          <option value="found">Found Items</option>
        </select>
      </div>
    </div>
  );
}

export default SearchFilter;