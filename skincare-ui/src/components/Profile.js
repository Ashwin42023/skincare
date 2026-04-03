import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import "./Profile.css";

function Profile({ onBack }) {
  const { user } = useAuth();
  const token = localStorage.getItem("skincare_token");
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    contact: "",
    dob: "",
    age: "",
    gender: "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    fetch("http://localhost:5000/api/profile/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) {
          setForm({
            name: d.profile.name || user.name,
            email: d.profile.email || user.email,
            contact: d.profile.contact || "",
            dob: d.profile.dob ? d.profile.dob.split("T")[0] : "",
            age: d.profile.age || "",
            gender: d.profile.gender || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", type: "" });
    try {
      const res = await fetch("http://localhost:5000/api/profile/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) setMsg({ text: "Profile saved successfully.", type: "success" });
      else setMsg({ text: data.message, type: "error" });
    } catch {
      setMsg({ text: "Unable to connect to server.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <button className="back-btn" onClick={onBack}>← Back to Dashboard</button>

        <div className="profile-avatar">
          {form.name.charAt(0).toUpperCase()}
        </div>
        <h2 className="profile-title">My Profile</h2>
        <p className="profile-subtitle">Update your personal information</p>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Contact Number</label>
              <input name="contact" value={form.contact} onChange={handleChange} placeholder="+92 300 0000000" />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input name="dob" type="date" value={form.dob} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input name="age" type="number" value={form.age} onChange={handleChange} placeholder="25" min="1" max="120" />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          {msg.text && (
            <p className={msg.type === "success" ? "profile-success" : "profile-error"}>
              {msg.text}
            </p>
          )}

          <button type="submit" className="profile-save-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
