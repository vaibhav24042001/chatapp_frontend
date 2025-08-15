import { useEffect, useState, useMemo } from "react"; 
import axios from "axios"; 
import { User, UserListProps } from "../interface/interfaceText";
import { MagnifyingGlassIcon, ArrowPathIcon, UserCircleIcon } from "@heroicons/react/24/outline";

function UserList({ onSelectUser, selectedUser }: UserListProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [username, setUsername] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");
      
      const res = await axios.get("http://localhost:5000/api/users/userlisting", {
        headers: { Authorization: `${token}` },
      });
      setUsers(res.data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      setError("Could not load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUsername = localStorage.getItem("user_name");
    setUsername(storedUsername);
    fetchUsers();
  }, []);

  // Efficient filtering with useMemo
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    
    const query = searchQuery.toLowerCase();
    return users.filter(user => 
      user.name.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  // Get online status (randomly in this example - replace with actual logic)
  const getRandomStatus = (id: string) => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return hash % 3 === 0 ? "offline" : hash % 3 === 1 ? "away" : "online";
  };

  return (
    <div className="w-120 h-screen bg-gray-900 flex flex-col border-r border-gray-800">
      {/* Header Section */}
      <div className="p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              {username ? username.charAt(0).toUpperCase() : "G"}
            </div>
            <div>
              <h2 className="text-white font-medium">
                {username || "Guest"}
              </h2>
              <span className="text-xs text-green-400">Online</span>
            </div>
          </div>
          <button 
            onClick={fetchUsers}
            className="p-2 text-gray-400 hover:text-blue-500 transition-colors rounded-full hover:bg-gray-700"
          >
            <ArrowPathIcon className="h-5 w-5" />
          </button>
        </div>
        
        {/* Search Box */}
        <div className="relative">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-700 text-gray-200 py-2 pl-10 pr-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-center p-4 text-red-400">
            <p>{error}</p>
            <button 
              onClick={fetchUsers}
              className="mt-2 text-blue-400 hover:underline"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center p-6 text-gray-400">
            {searchQuery ? "No users match your search" : "No users available"}
          </div>
        ) : (
          <div className="p-2">
            <div className="text-xs text-gray-400 px-3 py-2 uppercase font-semibold">
              All Users ({filteredUsers.length})
            </div>
            <ul className="space-y-1">
              {filteredUsers.map((user) => {
                const status = getRandomStatus(user._id);
                const isSelected = selectedUser && selectedUser._id === user._id;
                
                return (
                  <li
                    key={user._id}
                    onClick={() => onSelectUser(user)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                      isSelected 
                        ? "bg-blue-600/20 text-blue-400" 
                        : "hover:bg-gray-800/70 text-gray-300"
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-white shadow-lg">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div 
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-900 ${
                          status === 'online' ? 'bg-green-500' :
                          status === 'away' ? 'bg-yellow-500' : 'bg-gray-500'
                        }`}
                      ></div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {status === 'online' ? 'Active now' : 
                         status === 'away' ? 'Away' : 'Offline'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 p-4">
        <div className="flex justify-between text-gray-400 text-sm">
          <button className="hover:text-blue-400 transition-colors flex items-center gap-1">
            <UserCircleIcon className="h-4 w-4" />
            <span>Profile</span>
          </button>
          <button className="hover:text-red-400 transition-colors">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserList;