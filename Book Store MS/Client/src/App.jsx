import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConfigProvider, Spin } from "antd";
import { useEffect, useState } from "react";
import { api } from "./api/client";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Books from "./components/Books";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AddStudent from "./components/AddStudent";
import Logout from "./components/Logout";
import AddBook from "./components/AddBook";
import EditBook from "./components/EditBook";
import DeleteBook from "./components/DeleteBook";

const ProtectedAdminRoute = ({ role, authLoading, children }) => {
  if (authLoading) {
    return (
      <div className="auth-loader">
        <Spin size="large" />
      </div>
    );
  }
  if (role !== "admin") {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get("/auth/verify")
      .then((res) => {
        if (!active) return;
        if (res.data.login) {
          setRole(res.data.role);
          setUsername(res.data.username || "");
        } else {
          setRole("");
          setUsername("");
        }
      })
      .catch(() => {
        if (!active) return;
        setRole("");
        setUsername("");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#5b21b6",
          borderRadius: 10,
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
      }}
    >
      <BrowserRouter>
        <Navbar role={role} username={username} />
        <Routes>
          <Route path="/" element={<Home role={role} />} />
          <Route path="/books" element={<Books role={role} />} />
          <Route
            path="/login"
            element={<Login setRoleVar={setRole} setUsernameVar={setUsername} />}
          />
          <Route
            path="/logout"
            element={<Logout setRole={setRole} setUsername={setUsername} />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedAdminRoute role={role} authLoading={authLoading}>
                <Dashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/addstudent"
            element={
              <ProtectedAdminRoute role={role} authLoading={authLoading}>
                <AddStudent />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/addbook"
            element={
              <ProtectedAdminRoute role={role} authLoading={authLoading}>
                <AddBook />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/book/:id"
            element={
              <ProtectedAdminRoute role={role} authLoading={authLoading}>
                <EditBook />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/delete/:id"
            element={
              <ProtectedAdminRoute role={role} authLoading={authLoading}>
                <DeleteBook />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
