import { useState, useRef, useEffect } from "react";
import { useAuth } from "../AuthContext";
import "./Chat.css";

const API = "http://localhost:5000/api/chat";

function Chat({ onBack }) {
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const bottomRef = useRef(null);

  const token = localStorage.getItem("skincare_token");
  const authHeader = { Authorization: "Bearer " + token };

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await fetch(API + "/history", { headers: authHeader });
        const data = await res.json();
        if (res.ok) setChat(data.history);
      } catch {
      } finally {
        setHistoryLoading(false);
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  const saveMessage = async (role, text) => {
    try {
      await fetch(API + "/save", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify({ role, message: text }),
      });
    } catch {}
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    const userText = message;
    const userMsg = { role: "user", parts: [{ text: userText }] };
    const updatedChat = [...chat, userMsg];
    setChat(updatedChat);
    setLoading(true);
    setMessage("");
    await saveMessage("user", userText);
    try {
      const res = await fetch("http://localhost:5678/webhook/skin-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, history: updatedChat }),
      });
      const data = await res.json();
      const botText = data.reply;
      setChat((prev) => [...prev, { role: "model", parts: [{ text: botText }] }]);
      await saveMessage("model", botText);
    } catch {
      setChat((prev) => [...prev, { role: "model", parts: [{ text: "Sorry, could not reach the server." }] }]);
    }
    setLoading(false);
  };

  const clearHistory = async () => {
    if (!window.confirm("Clear all chat history?")) return;
    try {
      await fetch(API + "/clear", { method: "DELETE", headers: authHeader });
      setChat([]);
    } catch {
      alert("Failed to clear history.");
    }
  };

  return (
    <div className="chat-page">
      <aside className="chat-sidebar">
        <div className="sidebar-logo">GlowAI</div>
        <div className="sidebar-user">
          <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div>
            <p className="user-name">{user.name}</p>
            <p className="user-email">{user.email}</p>
          </div>
        </div>
        <div className="sidebar-tips">
          <p className="tips-title">Quick Tips</p>
          <ul>
            <li>Describe your skin type</li>
            <li>Mention any allergies</li>
            <li>Ask about routines</li>
            <li>Get product advice</li>
          </ul>
        </div>
        <button className="back-dashboard-btn" onClick={onBack}>Back to Dashboard</button>
        <button className="clear-btn" onClick={clearHistory}>Clear History</button>
        <button className="logout-btn" onClick={logout}>Sign Out</button>
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <div className="header-info">
            <span className="header-icon">AI</span>
            <div>
              <h1>{user.name} Chat</h1>
              <p>Personalized skincare advice just for you</p>
            </div>
          </div>
          <div className="online-badge">Online</div>
        </header>

        <div className="chat-messages">
          {historyLoading ? (
            <div className="chat-empty">
              <p style={{ color: "#aaa" }}>Loading history...</p>
            </div>
          ) : chat.length === 0 ? (
            <div className="chat-empty">
              <div className="empty-icon">Skincare</div>
              <h3>Hello, {user.name.split(" ")[0]}!</h3>
              <p>Ask me anything about skincare.</p>
              <div className="suggestion-chips">
                {["What is good for oily skin?", "How to reduce dark spots?", "Best morning routine?"].map((s) => (
                  <button key={s} className="chip" onClick={() => setMessage(s)}>{s}</button>
                ))}
              </div>
            </div>
          ) : (
            chat.map((msg, i) => (
              <div key={i} className={"message-row " + (msg.role === "user" ? "user-row" : "bot-row")}>
                {msg.role === "model" && <div className="bot-avatar">B</div>}
                <div className={"message-bubble " + (msg.role === "user" ? "user-bubble" : "bot-bubble")}>
                  {msg.parts[0].text}
                </div>
                {msg.role === "user" && (
                  <div className="user-msg-avatar">{user.name.charAt(0).toUpperCase()}</div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="message-row bot-row">
              <div className="bot-avatar">B</div>
              <div className="message-bubble bot-bubble typing-bubble">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Describe your skin concern..."
            disabled={loading || historyLoading}
          />
          <button onClick={sendMessage} disabled={loading || !message.trim()} className="send-btn">
            Send
          </button>
        </div>
      </main>
    </div>
  );
}

export default Chat;
