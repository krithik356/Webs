import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { Hash, Plus, LogOut } from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { channels, activeChannel, setActiveChannel, createChannel } = useChat();
  const [showCreate, setShowCreate] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");

  const handleCreate = (e) => {
    e.preventDefault();
    if (newChannelName.trim()) {
      createChannel(newChannelName);
      setNewChannelName("");
      setShowCreate(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>MediFind Chat</h3>
      </div>
      <div className="sidebar-channels">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h4>Channels</h4>
          <button style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }} onClick={() => setShowCreate(!showCreate)}>
            <Plus size={16} />
          </button>
        </div>
        
        {showCreate && (
          <form onSubmit={handleCreate} style={{ padding: "0 8px 8px" }}>
            <input 
              type="text" 
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="channel-name"
              style={{ width: "100%", padding: "4px", fontSize: "14px", background: "var(--bg-tertiary)", border: "none", color: "white", borderRadius: "4px", outline: "none" }}
              autoFocus
            />
          </form>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {channels.map(channel => (
            <div 
              key={channel._id}
              onClick={() => setActiveChannel(channel)}
              style={{
                padding: "8px",
                borderRadius: "4px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: activeChannel?._id === channel._id ? "var(--text-header)" : "var(--text-muted)",
                backgroundColor: activeChannel?._id === channel._id ? "var(--hover-bg-active)" : "transparent"
              }}
            >
              <Hash size={18} />
              <span style={{ fontSize: "15px", fontWeight: "500" }}>{channel.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="sidebar-user">
        <img src={user.avatar} alt="avatar" />
        <div className="user-info">
          <span className="name">{user.name}</span>
          <span className="status">Online</span>
        </div>
        <button onClick={logout} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}
