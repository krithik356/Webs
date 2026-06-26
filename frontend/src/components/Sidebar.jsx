import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { Hash, Lock, Plus, LogOut, Eye, EyeOff } from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { channels, activeChannel, setActiveChannel, createChannel, joinChannel } = useChat();

  // Create channel form state
  const [showCreate, setShowCreate] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [createPassword, setCreatePassword] = useState("");
  const [createError, setCreateError] = useState("");

  // Password modal state
  const [pendingChannel, setPendingChannel] = useState(null); // channel the user is trying to join
  const [enteredPassword, setEnteredPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [joining, setJoining] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!newChannelName.trim()) return;
    if (isPrivate && !createPassword.trim()) {
      setCreateError("A password is required for private channels.");
      return;
    }
    const result = await createChannel(
      newChannelName.trim(),
      isPrivate ? "private" : "public",
      createPassword
    );
    if (result.ok) {
      setNewChannelName("");
      setCreatePassword("");
      setIsPrivate(false);
      setShowCreate(false);
    } else {
      setCreateError(result.data?.message || "Failed to create channel.");
    }
  };

  const isMember = (channel) => {
    if (!channel.members) return false;
    return channel.members.some(
      (m) => (typeof m === "object" ? m._id : m) === user._id
    );
  };

  const isOwner = (channel) => {
    if (!channel.owner) return false;
    const ownerId = typeof channel.owner === "object" ? channel.owner._id : channel.owner;
    return ownerId === user._id;
  };

  const handleChannelClick = (channel) => {
    // Public channels — always accessible
    if (channel.type !== "private") {
      setActiveChannel(channel);
      return;
    }
    // Owner can always enter their own channel
    if (isOwner(channel)) {
      setActiveChannel(channel);
      return;
    }
    // Already a member — no password needed again
    if (isMember(channel)) {
      setActiveChannel(channel);
      return;
    }
    // Otherwise, show password modal
    setPendingChannel(channel);
    setEnteredPassword("");
    setPasswordError("");
    setShowPasswordText(false);
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!enteredPassword.trim()) {
      setPasswordError("Please enter the password.");
      return;
    }
    setJoining(true);
    setPasswordError("");
    const result = await joinChannel(pendingChannel._id, enteredPassword);
    setJoining(false);
    if (result.ok) {
      setPendingChannel(null);
    } else {
      setPasswordError(result.message || "Incorrect password.");
    }
  };

  const getOwnerName = (channel) => {
    if (!channel.owner) return null;
    if (typeof channel.owner === "object") return channel.owner.name;
    return null;
  };

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>MediFind Chat</h3>
        </div>
        <div className="sidebar-channels">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4>Channels</h4>
            <button
              style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              onClick={() => { setShowCreate(!showCreate); setCreateError(""); }}
            >
              <Plus size={16} />
            </button>
          </div>

          {showCreate && (
            <form onSubmit={handleCreate} className="create-channel-form">
              <input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="channel-name"
                className="create-channel-input"
                autoFocus
              />

              {/* Private toggle */}
              <label className="private-toggle-label">
                <div
                  className={`toggle-switch ${isPrivate ? "toggle-on" : ""}`}
                  onClick={() => setIsPrivate(!isPrivate)}
                  role="switch"
                  aria-checked={isPrivate}
                >
                  <div className="toggle-thumb" />
                </div>
                <span>Private channel</span>
              </label>

              {/* Password field — only shown when private */}
              {isPrivate && (
                <div className="create-password-wrap">
                  <Lock size={13} className="create-password-icon" />
                  <input
                    type="password"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    placeholder="Set a password…"
                    className="create-channel-input"
                  />
                </div>
              )}

              {createError && (
                <p style={{ color: "var(--danger)", fontSize: "11px", marginTop: "4px" }}>{createError}</p>
              )}

              <button type="submit" className="create-channel-submit">
                Create Channel
              </button>
            </form>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginTop: "4px" }}>
            {channels.map(channel => {
              const active = activeChannel?._id === channel._id;
              const ownerName = getOwnerName(channel);
              const isLocked = channel.type === "private";

              return (
                <div
                  key={channel._id}
                  onClick={() => handleChannelClick(channel)}
                  className={`channel-item ${active ? "channel-item-active" : ""}`}
                >
                  <div className="channel-icon">
                    {isLocked
                      ? <Lock size={16} />
                      : <Hash size={16} />
                    }
                  </div>
                  <div className="channel-text">
                    <span className="channel-name">{channel.name}</span>
                    {ownerName && (
                      <span className="channel-creator">by {ownerName}</span>
                    )}
                  </div>
                  {isLocked && !isOwner(channel) && !isMember(channel) && (
                    <Lock size={11} className="channel-lock-badge" />
                  )}
                </div>
              );
            })}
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

      {/* Password Modal */}
      {pendingChannel && (
        <div className="modal-overlay" onClick={() => setPendingChannel(null)}>
          <div className="password-modal" onClick={(e) => e.stopPropagation()}>
            <div className="password-modal-icon">
              <Lock size={28} />
            </div>
            <h3 className="password-modal-title">Private Channel</h3>
            <p className="password-modal-subtitle">
              <strong>#{pendingChannel.name}</strong> is private.
              {getOwnerName(pendingChannel) && (
                <> Created by <strong>{getOwnerName(pendingChannel)}</strong>.</>
              )}{" "}
              Enter the password to join.
            </p>

            <form onSubmit={handleJoin} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="password-input-wrap">
                <input
                  type={showPasswordText ? "text" : "password"}
                  value={enteredPassword}
                  onChange={(e) => setEnteredPassword(e.target.value)}
                  placeholder="Enter channel password…"
                  className="password-modal-input"
                  autoFocus
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPasswordText(!showPasswordText)}
                >
                  {showPasswordText ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {passwordError && (
                <p className="password-error">{passwordError}</p>
              )}

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="password-modal-cancel"
                  onClick={() => setPendingChannel(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="password-modal-submit" disabled={joining}>
                  {joining ? "Joining…" : "Join Channel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

