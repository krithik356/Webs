import { format } from "date-fns";

export default function MessageBubble({ message, isCompact }) {
  if (isCompact) {
    return (
      <div style={{ display: "flex", padding: "2px 16px 2px 72px", position: "relative", ':hover > span': { display: 'block' } }}>
        <span style={{ 
          position: "absolute", 
          left: "16px", 
          fontSize: "10px", 
          color: "var(--text-muted)",
        }}>
          {format(new Date(message.createdAt), "HH:mm")}
        </span>
        <div style={{ color: "var(--text-normal)", fontSize: "15px", lineHeight: "1.375rem", wordBreak: "break-word" }}>
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", padding: "16px 16px 2px 16px", gap: "16px", marginTop: "4px" }}>
      <img 
        src={message.sender.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${message.sender.username}`} 
        alt={message.sender.username} 
        style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "var(--bg-tertiary)", flexShrink: 0 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "4px" }}>
          <span style={{ color: "var(--text-header)", fontWeight: "500", fontSize: "16px" }}>
            {message.sender.name}
          </span>
          <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>
            {format(new Date(message.createdAt), "dd/MM/yyyy HH:mm")}
          </span>
        </div>
        <div style={{ color: "var(--text-normal)", fontSize: "15px", lineHeight: "1.375rem", wordBreak: "break-word" }}>
          {message.content}
        </div>
      </div>
    </div>
  );
}
