import { useAuth } from "../context/AuthContext";
import { ChatProvider } from "../context/ChatContext";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";

export default function ChatLayout() {
  return (
    <ChatProvider>
      <div className="chat-layout">
        <Sidebar />
        <ChatArea />
      </div>
    </ChatProvider>
  );
}
