import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import RewardsPreview from "./pages/RewardsPreview";
import Events from "./pages/Events";

// Customer pages
import CustomerLayout from "./layouts/CustomerLayout";
import Dashboard from "./pages/app/Dashboard";
import Rewards from "./pages/app/Rewards";
import Achievements from "./pages/app/Achievements";
import Leaderboard from "./pages/app/Leaderboard";
import History from "./pages/app/History";
import Referrals from "./pages/app/Referrals";

// Admin pages
import AdminLayout from "./layouts/AdminLayout";
import AdminOverview from "./pages/admin/Overview";
import AdminStations from "./pages/admin/Stations";
import AdminBilling from "./pages/admin/Billing";
import AdminUsers from "./pages/admin/Users";
import AdminRewards from "./pages/admin/Rewards";
import AdminRedemptions from "./pages/admin/Redemptions";
import AdminDevices from "./pages/admin/Devices";
import AdminSettings from "./pages/admin/Settings";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/rewards-preview" element={<RewardsPreview />} />
          <Route path="/events" element={<Events />} />

          {/* Customer app routes */}
          <Route path="/app" element={<CustomerLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="referrals" element={<Referrals />} />
            <Route path="history" element={<History />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="overview" element={<AdminOverview />} />
            <Route path="stations" element={<AdminStations />} />
            <Route path="billing" element={<AdminBilling />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="rewards" element={<AdminRewards />} />
            <Route path="redemptions" element={<AdminRedemptions />} />
            <Route path="devices" element={<AdminDevices />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
