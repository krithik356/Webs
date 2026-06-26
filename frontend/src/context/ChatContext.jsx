import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useSocket } from "./SocketContext";

const ChatContext = createContext();
export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const [channels, setChannels] = useState([]);
  const [activeChannel, setActiveChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const { user } = useAuth();
  const { socket } = useSocket();

  useEffect(() => {
    if (!user) return;
    
    fetch(`${import.meta.env.VITE_API_URL}/channels`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(res => res.json())
      .then(data => {
        setChannels(data);
        if (data.length > 0) setActiveChannel(data[0]);
      });
  }, [user]);

  useEffect(() => {
    if (!activeChannel || !user) return;

    fetch(`${import.meta.env.VITE_API_URL}/messages/channel/${activeChannel._id}`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(res => res.json())
      .then(data => setMessages(data));

    if (socket) {
      socket.emit("join-channel", activeChannel._id);
    }
  }, [activeChannel, user, socket]);

  useEffect(() => {
    if (!socket) return;
    
    const handleReceiveMessage = (message) => {
      if (activeChannel && message.channelId === activeChannel._id) {
        setMessages(prev => [...prev, message]);
      }
    };

    socket.on("receive-message", handleReceiveMessage);
    
    return () => {
      socket.off("receive-message", handleReceiveMessage);
    };
  }, [socket, activeChannel]);

  const sendMessage = (content) => {
    if (!socket || !activeChannel || !content.trim()) return;
    socket.emit("send-message", {
      channelId: activeChannel._id,
      content,
      senderId: user._id
    });
  };

  const createChannel = async (name, type = "public", password = "") => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/channels`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}` 
      },
      body: JSON.stringify({ name, type, password })
    });
    const newChannel = await res.json();
    if (res.ok) {
      setChannels(prev => [...prev, newChannel]);
      setActiveChannel(newChannel);
    }
    return { ok: res.ok, data: newChannel };
  };

  // Attempt to join a private channel with a password.
  // Returns { ok, message } so the caller can show errors.
  const joinChannel = async (channelId, password) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/channels/${channelId}/join`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (res.ok) {
      // Update the channel in local state to reflect the user is now a member
      setChannels(prev =>
        prev.map(ch => (ch._id === channelId ? { ...ch, members: data.members } : ch))
      );
      setActiveChannel(data);
    }
    return { ok: res.ok, message: data.message };
  };

  return (
    <ChatContext.Provider value={{
      channels,
      activeChannel,
      setActiveChannel,
      messages,
      sendMessage,
      createChannel,
      joinChannel,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

