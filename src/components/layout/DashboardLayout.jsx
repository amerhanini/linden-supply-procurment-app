import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, FolderOpen, Settings, LogOut, Menu, X, Shield, AlertTriangle,
  BarChart3, Percent, FileSearch, Package, Send, ClipboardList, Loader2, BookOpen, Users
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";

const customerLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dashboard/rfqs", label: "RFQ Tracker", icon: Send },
  { to: "/dashboard/procurement", label: "Procurement Board", icon: ClipboardList },
  { to: "/catalog", label: "Catalog", icon: BookOpen },
  { to: "/dashboard/suppliers", label: "Suppliers", icon: Package },
  { to: "/dashboard/compliance", label: "Compliance", icon: Shield },
  { to: "/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/catalog", label: "Catalog", icon: BookOpen },
  { to: "/admin", label: "Admin Hub", icon: Shield },
  { to: "/admin/catalog", label: "↳ SKU Catalog", icon: BookOpen },
  { to: "/admin/users", label: "↳ Users", icon: Users },
  { to: "/admin/takeoff-queue", label: "Takeoff Queue", icon: FileSearch },
  { to: "/admin/suppliers", label: "Suppliers", icon: Package },
  { to: "/admin/rfqs", label: "RFQs", icon: FolderOpen },
  { to: "/admin/tariffs", label: "Tariffs", icon: Shield },
  { to: "/admin/audit-log", label: "Audit Log", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const location = useLocation();
  const queryClient = useQueryClient();
  const { logout } = useAuth();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const isAdmin = user?.role === "linden_admin" || user?.role === "linden_estimator" || user?.role === "admin";
  const links = isAdmin ? adminLinks : customerLinks;

  const handleSignOut = () => {
    setSigningOut(true);
    queryClient.clear();
    logout();
  };

  const NavLinks = ({ onClick }) => (
    <>
      {links.map(link => {
        const active = location.pathname === link.to ||
          (link.to !== "/dashboard" && location.pathname.startsWith(link.to));
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              active ? "bg-paper/10 text-paper font-medium" : "text-paper/60 hover:text-paper hover:bg-paper/5"
            }`}
          >
            <link.icon className="w-4 h-4" />
            {link.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-steel text-paper border-r border-steel fixed inset-y-0 left-0 z-40">
        <div className="p-6 border-b border-paper/10">
          <Link to="/">
            <Logo className="text-paper" size="sm" />
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavLinks />
        </nav>
        <div className="p-4 border-t border-paper/10">
          <div className="text-xs text-paper/40 mb-3 truncate">{user?.email}</div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-paper/60 hover:text-paper hover:bg-paper/5"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-steel text-paper h-14 flex items-center justify-between px-4 border-b border-paper/10">
        <Link to="/"><Logo className="text-paper" size="sm" /></Link>
        <button onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X className="w-5 h-5 text-paper" /> : <Menu className="w-5 h-5 text-paper" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)}>
          <aside className="w-64 bg-steel h-full pt-14 p-4" onClick={e => e.stopPropagation()}>
            <nav className="space-y-1">
              <NavLinks onClick={() => setSidebarOpen(false)} />
            </nav>
            <div className="mt-4 pt-4 border-t border-paper/10">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-paper/60 hover:text-paper hover:bg-paper/5"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
                Sign Out
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}