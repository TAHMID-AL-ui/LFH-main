import React, { useState, useEffect } from "react";
import "./App.css";
import Register from "./Register";
import Login from "./Login";
import LostItem from "./lostItem";
import FoundItem from "./foundItem";
import ItemsList from "./ItemsList";
import SearchFilter from "./SearchFilter";
import MyReports from "./MyReports";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshItems, setRefreshItems] = useState(false);
  const [activeTab, setActiveTab] = useState("allItems");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", jwtToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  const handleItemReported = () => {
    setRefreshItems(prev => !prev);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Lost & Found App</h1>
        {user ? (
          <div className="user-info">
            <p>Welcome, {user.name}! {user.isAdmin && "(Admin)"}</p>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        ) : (
          <p>Please register or login</p>
        )}
      </header>

      <main className="app-main">
        {!user ? (
          <div className="auth-container">
            <Register onRegister={handleLogin} />
            <Login onLogin={handleLogin} />
          </div>
        ) : (
          <div className="main-content">
            <div className="tabs-container">
              <button 
                className={activeTab === "allItems" ? "tab-active" : "tab"}
                onClick={() => setActiveTab("allItems")}
              >
                All Items
              </button>
              <button 
                className={activeTab === "myReports" ? "tab-active" : "tab"}
                onClick={() => setActiveTab("myReports")}
              >
                My Reports
              </button>
              
              {/* Only show Admin Dashboard tab for admin users */}
              {user.isAdmin && (
                <button 
                  className={activeTab === "adminTools" ? "tab-active" : "tab"}
                  onClick={() => setActiveTab("adminTools")}
                >
                  Admin Dashboard
                </button>
              )}
            </div>

            <SearchFilter 
              onSearch={setSearchTerm}
              onCategoryFilter={setCategoryFilter}
            />

            {activeTab === "allItems" && (
              <ItemsList 
                token={token} 
                currentUserId={user.id} 
                refreshTrigger={refreshItems}
                searchTerm={searchTerm}
                categoryFilter={categoryFilter}
              />
            )}

            {activeTab === "myReports" && (
              <MyReports token={token} currentUserId={user.id} />
            )}

            {/* Only show Admin Dashboard for admin users */}
            {user.isAdmin && activeTab === "adminTools" && (
              <AdminDashboard token={token} />
            )}

            <div className="forms-container">
              <LostItem token={token} onItemReported={handleItemReported} />
              <FoundItem token={token} onItemReported={handleItemReported} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;