import { useState, useRef, useEffect } from "react";
import { useChat } from "../context/ChatContext";
import { Hash, Send } from "lucide-react";
import MessageBubble from "./MessageBubble";

export default function ChatArea() {
  const { activeChannel, messages, sendMessage } = useChat();
  const [content, setContent] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (content.trim()) {
      sendMessage(content);
      setContent("");
    }
  };

  if (!activeChannel) {
    return (
      <div className="main-chat" style={{ alignItems: "center", justifyContent: "center" }}>
        <h2 style={{ color: "var(--text-muted)" }}>Select a channel to start chatting</h2>
      </div>
    );
  }

  return (
    <div className="main-chat">
      <div className="chat-header">
        <Hash size={24} style={{ color: "var(--text-muted)", marginRight: "8px" }} />
        <h3>{activeChannel.name}</h3>
      </div>
      
      <div className="messages-area">
        {messages.map((msg, i) => {
          const isSameUser = i > 0 && messages[i - 1].sender._id === msg.sender._id;
          return <MessageBubble key={msg._id} message={msg} isCompact={isSameUser} />;
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-area">
        <form onSubmit={handleSend} style={{ position: "relative" }}>
          <input 
            type="text" 
            placeholder={`Message #${activeChannel.name}`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button 
            type="submit" 
            style={{ 
              position: "absolute", 
              right: "12px", 
              top: "50%", 
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: content.trim() ? "var(--brand)" : "var(--text-muted)",
              cursor: content.trim() ? "pointer" : "default"
            }}
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
