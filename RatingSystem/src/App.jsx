// src/App.jsx
import { useState } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./hooks/useAuth";

import Navbar from "./components/layout/Navbar";
import LoginForm from "./components/auth/LoginForm";
import SignupForm from "./components/auth/SignupForm";
import AdminDashboard from "./components/dashboards/AdminDashboard";
import UserDashboard from "./components/dashboards/UserDashboard";
import StoreOwnerDashboard from "./components/dashboards/StoreOwnerDashboard";

const queryClient = new QueryClient();

function AuthenticatedApp() {
  const { authState } = useAuth();

  // ✅ Tailwind test banner at the top
  const TailwindTestBanner = () => (
    <div className="w-full bg-blue-500 text-white text-center py-2 font-bold">
      Tailwind is working!
    </div>
  );

  if (authState.loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    return <AuthPages />;
  }

  const getDashboardComponent = () => {
    switch (authState.user?.role) {
      case "admin":
        return <AdminDashboard />;
      case "user":
        return <UserDashboard />;
      case "store_owner":
        return <StoreOwnerDashboard />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <TailwindTestBanner /> {/* This will confirm Tailwind works */}
      <Navbar />
      <main>{getDashboardComponent()}</main>
    </div>
  );
}

function AuthPages() {
  const [showSignup, setShowSignup] = useState(false);

  return (
    <>
      {showSignup ? (
        <SignupForm onSwitchToLogin={() => setShowSignup(false)} />
      ) : (
        <LoginForm onSwitchToSignup={() => setShowSignup(true)} />
      )}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AuthenticatedApp />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
