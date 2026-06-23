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

  const createChannel = async (name, type = "public") => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/channels`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}` 
      },
      body: JSON.stringify({ name, type })
    });
    const newChannel = await res.json();
    setChannels([...channels, newChannel]);
    setActiveChannel(newChannel);
  };

  return (
    <ChatContext.Provider value={{
      channels,
      activeChannel,
      setActiveChannel,
      messages,
      sendMessage,
      createChannel
    }}>
      {children}
    </ChatContext.Provider>
  );
};
