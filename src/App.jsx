import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import PageNotFound from "./lib/PageNotFound";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";

// Layouts
import PublicLayout from "@/components/layout/PublicLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";

// Public pages
import Home from "@/pages/Home";
import HowItWorks from "@/pages/HowItWorks";
import Trades from "@/pages/Trades";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Terms from "@/pages/legal/Terms";
import Privacy from "@/pages/legal/Privacy";

// Dashboard pages
import Dashboard from "@/pages/Dashboard";
import DashboardRFQs from "@/pages/dashboard/DashboardRFQs";
import DashboardSuppliers from "@/pages/dashboard/DashboardSuppliers";
import DashboardCompliance from "@/pages/dashboard/DashboardCompliance";
import ProcurementBoard from "@/pages/dashboard/ProcurementBoard";
import NewProject from "@/pages/projects/NewProject";
import ProjectDetail from "@/pages/projects/ProjectDetail";
import BidLeveling from "@/pages/leveling/BidLeveling";
import Profile from "@/pages/settings/Profile";

// Admin pages
import TakeoffQueue from "@/pages/admin/TakeoffQueue";
import TakeoffReview from "@/pages/admin/TakeoffReview";
import Catalog from "@/pages/Catalog";
import CatalogAdmin from "@/pages/admin/CatalogAdmin";
import AdminHub from "@/pages/admin/AdminHub";
import AdminUsers from "@/pages/admin/AdminUsers";
import AuditLogPage from "@/pages/admin/AuditLogPage";
import BulkImport from "@/pages/admin/BulkImport";
import Settings from "@/pages/settings/Settings";
import Suppliers from "@/pages/admin/Suppliers";
import NewSupplier from "@/pages/admin/NewSupplier";
import AdminRFQs from "@/pages/admin/AdminRFQs";
import Margins from "@/pages/admin/Margins";
import Tariffs from "@/pages/admin/Tariffs";
import Reports from "@/pages/admin/Reports";
import Alerts from "@/pages/admin/Alerts";
import SupplierPortal from "@/pages/supplier/SupplierPortal";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === "user_not_registered") {
      return <UserNotRegisteredError />;
    } else if (authError.type === "auth_required") {
      return <Navigate to="/" replace />;
    }
  }

  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/trades" element={<Trades />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/legal/terms" element={<Terms />} />
        <Route path="/legal/privacy" element={<Privacy />} />
      </Route>

      {/* Dashboard (authenticated) */}
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/rfqs" element={<DashboardRFQs />} />
        <Route path="/dashboard/procurement" element={<ProcurementBoard />} />
        <Route path="/dashboard/suppliers" element={<DashboardSuppliers />} />
        <Route path="/dashboard/compliance" element={<DashboardCompliance />} />
        <Route path="/projects/new" element={<NewProject />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/projects/:id/leveling/:trade" element={<BidLeveling />} />
        <Route path="/settings/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/catalog" element={<Catalog />} />

        {/* Admin */}
        <Route path="/admin/takeoff-queue" element={<TakeoffQueue />} />
        <Route path="/admin/takeoff/:item_id" element={<TakeoffReview />} />
        <Route path="/admin/suppliers" element={<Suppliers />} />
        <Route path="/admin/suppliers/new" element={<NewSupplier />} />
        <Route path="/admin/rfqs" element={<AdminRFQs />} />
        <Route path="/admin/margins" element={<Margins />} />
        <Route path="/admin/tariffs" element={<Tariffs />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/alerts" element={<Alerts />} />
        <Route path="/admin/catalog" element={<CatalogAdmin />} />
        <Route path="/admin" element={<AdminHub />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/audit-log" element={<AuditLogPage />} />
        <Route path="/admin/imports" element={<BulkImport />} />
      </Route>

      {/* Supplier Portal */}
      <Route path="/supplier/rfqs" element={<SupplierPortal />} />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;