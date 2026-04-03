import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import Chat from "./components/Chat";

function App() {
  const { user } = useAuth();
  const [showRegister, setShowRegister] = useState(false);
  const [view, setView] = useState("dashboard");

  if (!user) {
    return showRegister
      ? <Register onSwitch={() => setShowRegister(false)} />
      : <Login onSwitch={() => setShowRegister(true)} />;
  }

  if (view === "profile") {
    return <Profile onBack={() => setView("dashboard")} />;
  }

  if (view === "chat") {
    return <Chat onBack={() => setView("dashboard")} />;
  }

  return (
    <Dashboard
      onOpenChat={() => setView("chat")}
      onOpenProfile={() => setView("profile")}
    />
  );
}

export default App;
