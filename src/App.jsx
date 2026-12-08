import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { ToastContainer } from "react-toastify";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import MyProfile from "./pages/profile/MyProfile";
import Settings from "./pages/profile/Settings";

import MainLayout from "./components/dashboard/layout/MainLayout";

const App = () => {
  // Global screen selection
  const [activeScreen, setActiveScreen] = useState("benefits");

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Common layout */}
        <Route
          element={
            <MainLayout
              activeScreen={activeScreen}
              setActiveScreen={setActiveScreen}
            />
          }
        >
          <Route
            path="/"
            element={
              <Dashboard
                activeScreen={activeScreen}
              />}
          />

          <Route
            path="/profile"
            element={<MyProfile />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />
        </Route>

        {/* Invalid routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        style={{ zIndex: 99999 }}
      />
    </BrowserRouter>
  );
};

export default App;