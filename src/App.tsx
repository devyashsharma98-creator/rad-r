import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { BackgroundMusic } from "@/components/landing/BackgroundMusic";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// Only show gaming UI (theme toggle + music) on non-cafe routes
const GamingUI = () => {
  const { pathname } = useLocation();
  if (pathname === "/") return null;
  const showMusic = pathname === "/arena" || pathname.startsWith("/app");
  return (
    <>
      {showMusic && <BackgroundMusic />}
      <ThemeToggle />
    </>
  );
};

// Lazy load pages for code splitting
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const RewardsPreview = lazy(() => import("./pages/RewardsPreview"));
const Events = lazy(() => import("./pages/Events"));
const PreRegister = lazy(() => import("./pages/PreRegister"));
const Waitlist = lazy(() => import("./pages/Waitlist"));
const Challenges = lazy(() => import("./pages/Challenges"));
const Survey = lazy(() => import("./pages/Survey"));

// Customer pages
const CustomerLayout = lazy(() => import("./layouts/CustomerLayout"));
const Dashboard = lazy(() => import("./pages/app/Dashboard"));
const Redeem = lazy(() => import("./pages/app/Redeem"));
const Rewards = lazy(() => import("./pages/app/Rewards"));
const Achievements = lazy(() => import("./pages/app/Achievements"));
const Leaderboard = lazy(() => import("./pages/app/Leaderboard"));
const History = lazy(() => import("./pages/app/History"));
const Referrals = lazy(() => import("./pages/app/Referrals"));

// Admin pages
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminOverview = lazy(() => import("./pages/admin/Overview"));
const AdminStations = lazy(() => import("./pages/admin/Stations"));
const AdminBilling = lazy(() => import("./pages/admin/Billing"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminRewards = lazy(() => import("./pages/admin/Rewards"));
const AdminRedemptions = lazy(() => import("./pages/admin/Redemptions"));
const AdminDevices = lazy(() => import("./pages/admin/Devices"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));

const CafeLanding = lazy(() => import("./pages/CafeLanding"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30000,
    },
  },
});

const LoadingFallback = () => (
  <div className="h-screen w-full flex items-center justify-center bg-background">
    <Loader2 className="w-10 h-10 animate-spin text-primary" />
  </div>
);

const App = () => {
  return (
    <ThemeProvider>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <GamingUI />
            <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<CafeLanding />} />
              <Route path="/arena" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/rewards-preview" element={<RewardsPreview />} />
              <Route path="/events" element={<Events />} />
              <Route path="/pre-register" element={<PreRegister />} />
              <Route path="/waitlist" element={<Waitlist />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/survey" element={<Survey />} />

              {/* Customer app routes — auth handled inside CustomerLayout */}
              <Route path="/app" element={<CustomerLayout />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="redeem" element={<Redeem />} />
                <Route path="rewards" element={<Rewards />} />
                <Route path="achievements" element={<Achievements />} />
                <Route path="leaderboard" element={<Leaderboard />} />
                <Route path="referrals" element={<Referrals />} />
                <Route path="history" element={<History />} />
              </Route>

              {/* Admin routes — auth + role check handled inside AdminLayout */}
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
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
    </ThemeProvider>
  );
};

export default App;
