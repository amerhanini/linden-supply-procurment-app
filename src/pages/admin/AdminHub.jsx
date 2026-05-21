import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Users, Shield, Upload, FileText, ArrowRight } from "lucide-react";

const TILES = [
  { label: "Catalog Management", desc: "Add, edit, publish SKUs and supplier offerings", to: "/admin/catalog", icon: BookOpen, color: "text-primary" },
  { label: "User Management", desc: "Invite, role-assign, verify, and deactivate users", to: "/admin/users", icon: Users, color: "text-signal" },
  { label: "Tariff Defaults", desc: "Section 301 / 232 / AD-CVD rates by trade", to: "/admin/tariffs", icon: Shield, color: "text-warn" },
  { label: "Bulk Import", desc: "CSV upload for SKUs and suppliers", to: "/admin/imports", icon: Upload, color: "text-pass" },
  { label: "Audit Log", desc: "Full history of all system actions", to: "/admin/audit-log", icon: FileText, color: "text-concrete" },
];

export default function AdminHub() {
  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <h1 className="text-display text-2xl md:text-3xl mb-1">Admin</h1>
      <p className="text-sm text-concrete mb-10">Owner and Admin access only.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TILES.map(tile => (
          <Link key={tile.to} to={tile.to} className="group block border border-border rounded-2xl p-6 bg-card hover:border-primary/30 hover:shadow-md transition-all">
            <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-4 ${tile.color}`}>
              <tile.icon className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-sm mb-1">{tile.label}</h2>
            <p className="text-xs text-concrete mb-4 leading-relaxed">{tile.desc}</p>
            <div className="flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Open <ArrowRight className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}