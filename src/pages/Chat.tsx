import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { Message, ChatProps } from "../interface/interfaceText";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { ArrowLeftIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/solid";
import WarningModal from "./WarningModal"; // Import the modal

const socket = io("http://localhost:5000", { autoConnect: false });

function Chat({ selectedUser, onBack }: ChatProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [showModal, setShowModal] = useState(false); // State to handle modal
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const senderId = localStorage.getItem("user_id") || "";
  const senderName = localStorage.getItem("user_name") || "";

  const fetchMessages = async () => {
    if (!selectedUser) return;
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/messages/${senderId}/${selectedUser._id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${token}`,
          },
        }
      );
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    }
  };

  useEffect(() => {
    if (!selectedUser) return;
    socket.connect();
    socket.emit("joinRoom", senderId);
    fetchMessages();
    const handleReceiveMessage = (msg: Message) => {
      if (msg.sender.id === selectedUser._id || msg.receiverId === selectedUser._id) {
        setMessages((prev) =>
          prev.some((m) => m.content === msg.content && m.sender.id === msg.sender.id)
            ? prev
            : [...prev, msg]
        );
      }
    };
    socket.on("receiveMessage", handleReceiveMessage);
    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
      socket.disconnect();
    };
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = () => {
    if (!message.trim() || !selectedUser) return;

    // 🚨 Check for bad words before sending the message
    if (message.toLowerCase().includes("lund")) {
      setShowModal(true); // Show the warning modal
      return;
    }

    const newMessage: Message = {
      sender: { id: senderId, name: senderName },
      receiverId: selectedUser._id,
      content: message,
    };

    socket.emit("sendMessage", newMessage);
    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="flex-1 h-screen flex flex-col bg-gray-900 text-white">
      {showModal && <WarningModal onClose={() => setShowModal(false)} />} {/* Modal */}
      
      {/* Header */}
      <div className="px-4 py-3 bg-gray-800 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center">
          <button 
            onClick={onBack} 
            className="mr-3 p-2 rounded-full hover:bg-gray-700 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 text-gray-300" />
          </button>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-lg">
              {selectedUser?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800"></div>
          </div>
          <div className="ml-3">
            <h2 className="font-semibold">{selectedUser?.name}</h2>
            <p className="text-xs text-green-400">Online</p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-700 transition-colors">
          <EllipsisHorizontalIcon className="w-6 h-6 text-gray-300" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-900 to-gray-800">
        {messages.map((msg, idx) => {
          const isSender = msg.sender.id === senderId;
          return (
            <div key={idx} className={`flex ${isSender ? "justify-end" : "justify-start"}`}>
              <div className={`p-3 rounded-2xl shadow-lg ${isSender ? "bg-blue-600" : "bg-gray-700"}`}>
                <p className="text-sm">{msg.content}</p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 py-3 px-4 bg-gray-700 text-white rounded-full border border-gray-600 focus:outline-none"
            placeholder="Type a message..."
          />
          <button
            onClick={sendMessage}
            disabled={!message.trim()}
            className={`p-3 rounded-full shadow-md ${message.trim() ? "bg-blue-600 hover:bg-blue-500" : "bg-gray-700 text-gray-400 cursor-not-allowed"}`}
          >
            <PaperAirplaneIcon className="w-6 h-6 transform rotate-45" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;
