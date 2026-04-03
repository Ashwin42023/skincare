import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import "./Dashboard.css";

function Dashboard({ onOpenChat, onOpenProfile }) {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("skincare_token");

  useEffect(() => {
    fetch("http://localhost:5000/api/profile/me", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((r) => r.json())
      .then((d) => setProfile(d.profile || {}))
      .catch(() => setProfile({}))
      .finally(() => setLoading(false));
  }, []);

  const getInitials = (name) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  return (
    <div className="dashboard-page">
      <nav className="dash-nav">
        <div className="dash-nav-logo">GlowAI</div>
        <div className="dash-nav-right">
          <span className="dash-welcome">Hello, {user.name.split(" ")[0]}</span>
          <button className="dash-profile-btn" onClick={onOpenProfile}>My Profile</button>
          <button className="dash-logout-btn" onClick={logout}>Sign Out</button>
        </div>
      </nav>

      <div className="dashboard-body">
        <div className="dash-header">
          <h2>My Dashboard</h2>
          <p>Manage your profile and skincare chat</p>
        </div>

        {loading ? (
          <div className="dash-loading">Loading...</div>
        ) : (
          <div className="profile-overview-card">
            <div className="pov-avatar">{getInitials(user.name)}</div>
            <div className="pov-info">
              <h3>{user.name}</h3>
              <p className="pov-email">{user.email}</p>
              <div className="pov-details">
                {profile && profile.contact && <span>Contact: {profile.contact}</span>}
                {profile && profile.gender && <span>Gender: {profile.gender}</span>}
                {profile && profile.age && <span>Age: {profile.age}</span>}
                {profile && profile.dob && <span>DOB: {profile.dob.split("T")[0]}</span>}
              </div>
            </div>
            <div className="pov-actions">
              <button className="pov-chat-btn" onClick={onOpenChat}>
                Open My Chat
              </button>
              <button className="pov-edit-btn" onClick={onOpenProfile}>
                Edit Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
