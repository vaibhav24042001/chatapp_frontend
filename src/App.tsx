import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ChatList from "./pages/ChatList";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<ChatList />} />
      </Routes>
    </Router>
  );
}

export default App;
