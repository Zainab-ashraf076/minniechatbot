"use client";
import { useState, useRef, useEffect } from "react";

const WELCOME_TEXT = "Heyy! 🌸 Main Minnie hoon — tumhari personal AI bestie. Kya chal raha hai aaj? Kuch bhi poochho, main yahan hoon!";

function makeWelcomeMsg() {
  return {
    id: Date.now(),
    role: "bot",
    text: WELCOME_TEXT,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
}

function makeSession() {
  return {
    id: Date.now(),
    messages: [makeWelcomeMsg()],
    history: [],
    createdAt: new Date(),
    title: "New Chat",
  };
}

function timeAgo(date) {
  const diff = new Date() - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Abhi";
  if (mins < 60) return `${mins}m pehle`;
  if (hours < 24) return `${hours}h pehle`;
  if (days === 1) return "Kal";
  return `${days} din pehle`;
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 5, padding: "2px 0", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7, height: 7, borderRadius: "50%",
            background: "linear-gradient(135deg, #f472b6, #a78bfa)",
            display: "inline-block",
            animation: `mBounce 1.3s ease-in-out ${i * 0.18}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

const SUGGESTIONS = [
  "Apna parichay do 🌸",
  "Mujhe kuch sikhao 📚",
  "Ek funny joke sunao 😂",
  "Aaj ka plan banao 📝",
];

export default function Minnie() {
  const [sessions, setSessions] = useState(() => [makeSession()]);
  const [activeId, setActiveId] = useState(() => sessions[0].id);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiError, setApiError] = useState(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const activeSession = sessions.find((s) => s.id === activeId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, isTyping]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = { id: Date.now(), role: "user", text: trimmed, time: now };

    setInput("");
    setApiError(null);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeId) return s;
        const isFirst = s.messages.filter((m) => m.role === "user").length === 0;
        return {
          ...s,
          messages: [...s.messages, userMsg],
          title: isFirst ? trimmed.slice(0, 36) + (trimmed.length > 36 ? "…" : "") : s.title,
          createdAt: new Date(),
        };
      })
    );
    setIsTyping(true);

    const newHistory = [...(activeSession?.history || []), { role: "user", content: trimmed }];

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        text: data.text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id !== activeId
            ? s
            : { ...s, messages: [...s.messages, botMsg], history: [...newHistory, { role: "assistant", content: data.text }] }
        )
      );
    } catch {
      setApiError("Connection issue! Thodi der baad try karo 🙈");
      setSessions((prev) =>
        prev.map((s) =>
          s.id !== activeId ? s : { ...s, history: newHistory.slice(0, -1) }
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const newChat = () => {
    const s = makeSession();
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
    setApiError(null);
    setSidebarOpen(false);
  };

  const switchSession = (id) => {
    setActiveId(id);
    setSidebarOpen(false);
    setApiError(null);
  };

  const deleteSession = (e, id) => {
    e.stopPropagation();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (next.length === 0) {
        const s = makeSession();
        setActiveId(s.id);
        return [s];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  };

  const hasUserMessages = activeSession?.messages.filter((m) => m.role === "user").length > 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { height: 100%; overflow: hidden; background: #0d0f1a; }
        :root {
          --pink: #f472b6; --purple: #a78bfa; --indigo: #6366f1;
          --bg: #0d0f1a; --surface: rgba(255,255,255,0.04);
          --border: rgba(255,255,255,0.08); --text: rgba(255,255,255,0.9);
          --text-muted: rgba(255,255,255,0.4); --text-dim: rgba(255,255,255,0.22);
        }
        @keyframes mBounce {
          0%,80%,100% { transform: translateY(0) scale(1); opacity: 0.5; }
          40% { transform: translateY(-7px) scale(1.1); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-16px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulseGlow {
          0%,100% { box-shadow: 0 0 0 0 rgba(244,114,182,0.5), 0 4px 16px rgba(236,72,153,0.35); }
          50% { box-shadow: 0 0 0 8px rgba(244,114,182,0), 0 4px 20px rgba(236,72,153,0.5); }
        }
        @keyframes shimmer {
          0% { background-position: -300% center; }
          100% { background-position: 300% center; }
        }
        @keyframes floatBg {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(20px,-30px) scale(1.05); }
          66% { transform: translate(-15px,20px) scale(0.97); }
        }
        .app { display: flex; height: 100vh; width: 100vw; position: relative; overflow: hidden; font-family: 'Plus Jakarta Sans', sans-serif; }
        .bg-orb { position: fixed; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; animation: floatBg 12s ease-in-out infinite; }
        .bg-orb-1 { width: 500px; height: 500px; background: radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%); top: -100px; left: -80px; }
        .bg-orb-2 { width: 400px; height: 400px; background: radial-gradient(circle, rgba(244,114,182,0.09) 0%, transparent 70%); bottom: -60px; right: -60px; animation-delay: -5s; }
        .bg-orb-3 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%); top: 40%; left: 40%; animation-delay: -8s; }

        /* Sidebar */
        .sidebar { width: 272px; min-width: 272px; display: flex; flex-direction: column; background: rgba(13,15,26,0.97); border-right: 1px solid var(--border); z-index: 20; position: relative; transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); backdrop-filter: blur(24px); }
        .sidebar-top { padding: 22px 18px 16px; border-bottom: 1px solid var(--border); }
        .brand { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
        .brand-icon { width: 36px; height: 36px; border-radius: 12px; background: linear-gradient(135deg, #ec4899, #a78bfa); display: flex; align-items: center; justify-content: center; font-size: 18px; animation: pulseGlow 3s ease-in-out infinite; flex-shrink: 0; }
        .brand-text { font-family: 'Instrument Serif', serif; font-size: 24px; font-style: italic; background: linear-gradient(135deg, #f9a8d4, #c4b5fd, #818cf8); background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: shimmer 4s linear infinite; }
        .new-chat { width: 100%; padding: 10px 14px; border-radius: 12px; background: linear-gradient(135deg, rgba(236,72,153,0.15), rgba(167,139,250,0.15)); border: 1px solid rgba(244,114,182,0.25); color: #fda4af; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .new-chat:hover { background: linear-gradient(135deg, rgba(236,72,153,0.25), rgba(167,139,250,0.25)); border-color: rgba(244,114,182,0.5); color: #fecdd3; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(236,72,153,0.2); }
        .sidebar-body { flex: 1; overflow-y: auto; padding: 12px 10px; display: flex; flex-direction: column; gap: 4px; }
        .sidebar-body::-webkit-scrollbar { width: 3px; }
        .sidebar-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        .section-label { font-size: 10px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; color: var(--text-dim); padding: 8px 8px 4px; }
        .chat-item { padding: 10px 10px; border-radius: 10px; cursor: pointer; transition: all 0.18s; display: flex; align-items: flex-start; gap: 10px; border: 1px solid transparent; position: relative; animation: slideIn 0.25s ease forwards; }
        .chat-item:hover { background: rgba(255,255,255,0.05); }
        .chat-item.active { background: linear-gradient(135deg, rgba(244,114,182,0.1), rgba(167,139,250,0.1)); border-color: rgba(244,114,182,0.2); }
        .chat-item-icon { width: 28px; height: 28px; border-radius: 8px; background: var(--surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 13px; flex-shrink: 0; margin-top: 1px; }
        .chat-item.active .chat-item-icon { background: linear-gradient(135deg, rgba(236,72,153,0.2), rgba(167,139,250,0.2)); border-color: rgba(244,114,182,0.3); }
        .chat-item-body { flex: 1; min-width: 0; }
        .chat-item-title { font-size: 12.5px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
        .chat-item.active .chat-item-title { color: #fda4af; }
        .chat-item-time { font-size: 10px; color: var(--text-dim); margin-top: 2px; }
        .delete-btn { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 22px; height: 22px; border-radius: 6px; background: rgba(239,68,68,0.15); border: none; color: #f87171; cursor: pointer; display: none; align-items: center; justify-content: center; font-size: 11px; transition: all 0.15s; padding: 0; }
        .chat-item:hover .delete-btn { display: flex; }
        .delete-btn:hover { background: rgba(239,68,68,0.3); }
        .sidebar-footer { padding: 14px 18px; border-top: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
        .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #ef4444); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white; flex-shrink: 0; }
        .user-name { font-size: 12px; font-weight: 600; color: var(--text); }
        .user-sub { font-size: 10px; color: var(--text-dim); }

        /* Main */
        .chat-main { flex: 1; display: flex; flex-direction: column; min-width: 0; position: relative; z-index: 1; }
        .chat-header { display: flex; align-items: center; gap: 14px; padding: 14px 22px; background: rgba(13,15,26,0.7); border-bottom: 1px solid var(--border); backdrop-filter: blur(24px); z-index: 10; }
        .hamburger { display: none; flex-direction: column; gap: 4px; cursor: pointer; background: none; border: none; padding: 4px; }
        .hamburger span { width: 17px; height: 1.5px; background: var(--text-muted); border-radius: 2px; transition: all 0.2s; }
        .minnie-avatar { position: relative; flex-shrink: 0; }
        .avatar-circle { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #ec4899, #a78bfa, #6366f1); display: flex; align-items: center; justify-content: center; font-size: 20px; animation: pulseGlow 2.5s ease-in-out infinite; }
        .online-dot { position: absolute; bottom: 1px; right: 1px; width: 10px; height: 10px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 6px #4ade80; border: 2px solid var(--bg); }
        .header-info { flex: 1; }
        .header-name { font-family: 'Instrument Serif', serif; font-size: 17px; font-style: italic; background: linear-gradient(135deg, #fda4af, #c4b5fd); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1; }
        .header-sub { font-size: 11px; color: var(--text-dim); margin-top: 3px; display: flex; align-items: center; gap: 5px; }
        .h-actions { display: flex; gap: 6px; }
        .h-btn { width: 34px; height: 34px; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 14px; transition: all 0.18s; }
        .h-btn:hover { background: rgba(255,255,255,0.08); color: var(--text); }

        /* Messages */
        .msgs { flex: 1; overflow-y: auto; padding: 28px 20px 16px; display: flex; flex-direction: column; gap: 22px; }
        .msgs::-webkit-scrollbar { width: 4px; }
        .msgs::-webkit-scrollbar-track { background: transparent; }
        .msgs::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }
        .msg-row { display: flex; gap: 11px; align-items: flex-end; animation: fadeUp 0.3s ease both; }
        .msg-row.user { flex-direction: row-reverse; }
        .msg-avi { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; margin-bottom: 2px; }
        .msg-avi.bot { background: linear-gradient(135deg, #ec4899, #8b5cf6); box-shadow: 0 2px 10px rgba(236,72,153,0.3); }
        .msg-avi.user { background: linear-gradient(135deg, #f59e0b, #ef4444); }
        .bubble-wrap { max-width: min(65%, 500px); display: flex; flex-direction: column; gap: 5px; }
        .msg-row.user .bubble-wrap { align-items: flex-end; }
        .bubble { padding: 12px 16px; font-size: 14px; line-height: 1.7; word-break: break-word; white-space: pre-wrap; }
        .bubble.bot { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); border-radius: 18px 18px 18px 4px; color: rgba(255,255,255,0.88); backdrop-filter: blur(8px); }
        .bubble.user { background: linear-gradient(135deg, #db2777, #7c3aed); border-radius: 18px 18px 4px 18px; color: white; box-shadow: 0 4px 24px rgba(219,39,119,0.3); }
        .bubble-meta { display: flex; align-items: center; gap: 6px; font-size: 10px; color: var(--text-dim); padding: 0 4px; }
        .msg-row.user .bubble-meta { justify-content: flex-end; }
        .typing-wrap { display: flex; gap: 11px; align-items: flex-end; animation: fadeUp 0.25s ease both; }
        .typing-bubble { padding: 14px 18px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); border-radius: 18px 18px 18px 4px; backdrop-filter: blur(8px); display: inline-block; }

        /* Welcome */
        .welcome { display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1; padding: 40px 20px; text-align: center; gap: 8px; }
        .welcome-emoji { font-size: 52px; margin-bottom: 8px; animation: fadeUp 0.4s ease both; }
        .welcome-title { font-family: 'Instrument Serif', serif; font-size: 32px; font-style: italic; background: linear-gradient(135deg, #fda4af, #c4b5fd, #818cf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: fadeUp 0.4s 0.1s ease both; opacity: 0; }
        .welcome-sub { font-size: 14px; color: var(--text-muted); animation: fadeUp 0.4s 0.2s ease both; opacity: 0; margin-bottom: 24px; }
        .suggestions-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 400px; width: 100%; animation: fadeUp 0.4s 0.3s ease both; opacity: 0; }
        .sug-card { padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); color: rgba(255,255,255,0.7); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; text-align: left; font-family: 'Plus Jakarta Sans', sans-serif; }
        .sug-card:hover { background: rgba(244,114,182,0.1); border-color: rgba(244,114,182,0.3); color: #fda4af; transform: translateY(-2px); }

        /* Error */
        .err-bar { margin: 0 20px 10px; padding: 10px 14px; border-radius: 12px; background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; font-size: 12.5px; display: flex; align-items: center; gap: 8px; }

        /* Input */
        .input-area { padding: 12px 18px 18px; background: rgba(13,15,26,0.8); border-top: 1px solid var(--border); backdrop-filter: blur(24px); }
        .input-box { display: flex; align-items: flex-end; gap: 10px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; padding: 10px 10px 10px 16px; transition: all 0.2s; }
        .input-box:focus-within { border-color: rgba(244,114,182,0.4); background: rgba(255,255,255,0.06); box-shadow: 0 0 0 3px rgba(244,114,182,0.07); }
        .chat-ta { flex: 1; background: none; border: none; outline: none; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; resize: none; line-height: 1.55; max-height: 120px; overflow-y: auto; }
        .chat-ta::placeholder { color: var(--text-dim); }
        .chat-ta::-webkit-scrollbar { width: 3px; }
        .chat-ta::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
        .send-btn { width: 38px; height: 38px; border-radius: 12px; background: linear-gradient(135deg, #db2777, #7c3aed); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.2s; box-shadow: 0 3px 14px rgba(219,39,119,0.4); }
        .send-btn:hover { transform: scale(1.07) rotate(-3deg); box-shadow: 0 5px 20px rgba(219,39,119,0.55); }
        .send-btn:active { transform: scale(0.95); }
        .send-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; box-shadow: none; }
        .input-hint { font-size: 10px; color: var(--text-dim); text-align: right; margin-top: 6px; padding-right: 2px; }

        /* Overlay */
        .overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 15; backdrop-filter: blur(6px); }

        @media (max-width: 700px) {
          .sidebar { position: fixed; top: 0; left: 0; bottom: 0; transform: translateX(-100%); box-shadow: 4px 0 30px rgba(0,0,0,0.5); }
          .sidebar.open { transform: translateX(0); }
          .overlay.show { display: block; }
          .hamburger { display: flex; }
          .bubble-wrap { max-width: 82%; }
          .msgs { padding: 20px 14px 12px; }
          .input-area { padding: 10px 12px 14px; }
          .suggestions-grid { grid-template-columns: 1fr; max-width: 300px; }
          .welcome-title { font-size: 26px; }
        }
      `}</style>

      <div className="app">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className={`overlay ${sidebarOpen ? "show" : ""}`} onClick={() => setSidebarOpen(false)} />

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-top">
            <div className="brand">
              <div className="brand-icon">🌸</div>
              <div className="brand-text">Minnie</div>
            </div>
            <button className="new-chat" onClick={newChat}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Chat
            </button>
          </div>
          <div className="sidebar-body">
            {sessions.length > 0 && <div className="section-label">Recent Chats</div>}
            {sessions.map((s) => (
              <div key={s.id} className={`chat-item ${s.id === activeId ? "active" : ""}`} onClick={() => switchSession(s.id)}>
                <div className="chat-item-icon">{s.messages.filter((m) => m.role === "user").length > 0 ? "💬" : "🌸"}</div>
                <div className="chat-item-body">
                  <div className="chat-item-title">{s.title}</div>
                  <div className="chat-item-time">{timeAgo(s.createdAt)}</div>
                </div>
                <button className="delete-btn" onClick={(e) => deleteSession(e, s.id)}>✕</button>
              </div>
            ))}
          </div>
          <div className="sidebar-footer">
            <div className="user-avatar">U</div>
            <div>
              <div className="user-name">You</div>
              <div className="user-sub">Free Plan</div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="chat-main">
          <div className="chat-header">
            <button className="hamburger" onClick={() => setSidebarOpen(true)}>
              <span /><span /><span />
            </button>
            <div className="minnie-avatar">
              <div className="avatar-circle">🌸</div>
              <div className="online-dot" />
            </div>
            <div className="header-info">
              <div className="header-name">Minnie</div>
              <div className="header-sub">
                {isTyping ? <span style={{ color: "#f472b6" }}>● typing...</span> : <><span style={{ color: "#4ade80" }}>●</span> Online · Ready to chat</>}
              </div>
            </div>
            <div className="h-actions">
              <button className="h-btn" onClick={newChat} title="New Chat">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              </button>
              <button className="h-btn" title="Settings">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
              </button>
            </div>
          </div>

          {!hasUserMessages ? (
            <div className="welcome">
              <div className="welcome-emoji">🌸</div>
              <div className="welcome-title">Hey! Main Minnie hoon</div>
              <div className="welcome-sub">Tumhari AI bestie — Kuch bhi poochho, main yahan hoon!</div>
              <div className="suggestions-grid">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="sug-card" onClick={() => { setInput(s); textareaRef.current?.focus(); }}>{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="msgs">
              {activeSession.messages.map((msg, i) => (
                <div key={msg.id} className={`msg-row ${msg.role}`} style={{ animationDelay: `${Math.min(i * 0.03, 0.15)}s` }}>
                  <div className={`msg-avi ${msg.role}`}>{msg.role === "bot" ? "🌸" : "😊"}</div>
                  <div className="bubble-wrap">
                    <div className={`bubble ${msg.role}`}>{msg.text}</div>
                    <div className="bubble-meta">{msg.time}</div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="typing-wrap">
                  <div className="msg-avi bot">🌸</div>
                  <div className="typing-bubble"><TypingIndicator /></div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}

          {apiError && <div className="err-bar">⚠️ {apiError}</div>}

          <div className="input-area">
            <div className="input-box">
              <textarea
                ref={textareaRef}
                className="chat-ta"
                placeholder="Ask anything..."
                value={input}
                rows={1}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onKeyDown={handleKey}
              />
              <button className="send-btn" onClick={sendMessage} disabled={!input.trim() || isTyping}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
            <div className="input-hint">Enter to send · Shift+Enter for new line</div>
          </div>
        </div>
      </div>
    </>
  );
}
