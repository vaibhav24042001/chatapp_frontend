import { useState } from "react";
import UserList from "./UserList";
import Chat from "./Chat";

function ChatPage() {
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div className="flex h-screen">
      {/* User List (Left Half) */}
      <div className="w-120 border-r border-gray-300">
        <UserList onSelectUser={setSelectedUser} />
      </div>

      {/* Chat (Right Half) */}
      <div className="w-260">
        <Chat selectedUser={selectedUser} />
      </div>
    </div>
  );
}

export default ChatPage;
