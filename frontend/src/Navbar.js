// src/Navbar.js
import React from "react";

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <h2 className="logo">Lost & Found</h2>
      <div className="nav-links">
        {!user && (
          <>
            <a href="#register">Register</a>
            <a href="#login">Login</a>
          </>
        )}
        {user && (
          <>
            <a href="#report-lost">Report Lost Item</a>
            <a href="#report-found">Report Found Item</a>
            <a href="#all-items">View All Items</a>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
