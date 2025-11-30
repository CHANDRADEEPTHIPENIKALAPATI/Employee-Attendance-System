

import React, { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";

function App() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  const [showRegister, setShowRegister] = useState(false);

  // If not logged in → show Login or Register
  if (!token || !user) {
    if (showRegister) {
      return <Register goToLogin={() => setShowRegister(false)} />;
    }
    return <Login goToRegister={() => setShowRegister(true)} />;
  }

  // If logged in → show dashboard
  return <Home />;
}

export default App;
