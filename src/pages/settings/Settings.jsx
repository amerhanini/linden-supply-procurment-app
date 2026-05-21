import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { User, Users, Shield, Bell, Plug, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations", label: "Integrations", icon: Plug },
];

const INTEGRATION_CARDS = [
  { name: "Zoho Books / Inventory", desc: "Sync POs and invoices to Zoho", status: "not_connected" },
  { name: "Google Drive", desc: "Auto-save spec sheets and cert files", status: "not_connected" },
];

export default function Settings() {
  const [tab, setTab] = useState("profile");
  const [form, setForm] = useState(null);
  const [notifs, setNotifs] = useState({ rfq_response: true, doc_expired: true, po_status: false });
  const qc = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
    onSuccess: (u) => { if (!form) setForm({ full_name: u.full_name || "", company_name: u.company_name || "", phone: u.phone || "", country: u.country || "" }); }
  });

  const isAdminOrOwner = user?.role === "admin" || user?.role === "OWNER" || user?.role === "ADMIN";

  const saveMutation = useMutation({
    mutationFn: () => base44.auth.updateMe(form),
    onSuccess: () => { qc.invalidateQueries(["currentUser"]); toast("Profile saved"); },
    onError: () => toast.error("Save failed"),
  });

  const adminTabs = isAdminOrOwner ? [
    { id: "team", label: "Team", icon: Users },
    { id: "tariffs", label: "Tariffs", icon: Shield },
  ] : [];

  const allTabs = [...TABS.slice(0,1), ...adminTabs, ...TABS.slice(1)];

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <h1 className="text-display text-2xl md:text-3xl mb-6">Settings</h1>

      <div className="flex gap-2 mb-8 flex-wrap border-b border-border pb-1">
        {allTabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-px ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-concrete hover:text-foreground"
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && form && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <Label className="text-xs">Full Name</Label>
              <Input value={form.full_name} onChange={e => setForm(p => ({...p, full_name: e.target.value}))} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Label className="text-xs">Email</Label>
              <Input value={user?.email || ""} disabled className="bg-muted" />
            </div>
            <div>
              <Label className="text-xs">Company</Label>
              <Input value={form.company_name} onChange={e => setForm(p => ({...p, company_name: e.target.value}))} />
            </div>
            <div>
              <Label className="text-xs">Phone</Label>
              <Input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} />
            </div>
            <div>
              <Label className="text-xs">Country</Label>
              <Input value={form.country} onChange={e => setForm(p => ({...p, country: e.target.value}))} />
            </div>
            <div>
              <Label className="text-xs">Role</Label>
              <Input value={user?.role || "VENDOR"} disabled className="bg-muted font-mono-num" />
              <p className="text-[10px] text-concrete mt-1">Role changes require an Admin — contact your account owner.</p>
            </div>
          </div>
          <Button className="bg-primary hover:bg-primary/90 gap-2" disabled={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Profile
          </Button>
        </div>
      )}

      {tab === "team" && (
        <div className="text-center py-12">
          <Users className="w-10 h-10 text-concrete/30 mx-auto mb-3" />
          <p className="font-semibold mb-1">User Management</p>
          <p className="text-sm text-concrete mb-5">Invite, role-assign, and manage team members.</p>
          <Link to="/admin/users"><Button className="bg-primary hover:bg-primary/90 gap-2">Open User Management <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>
      )}

      {tab === "tariffs" && (
        <div className="text-center py-12">
          <Shield className="w-10 h-10 text-concrete/30 mx-auto mb-3" />
          <p className="font-semibold mb-1">Tariff Defaults</p>
          <p className="text-sm text-concrete mb-5">Manage Section 301, 232, and AD/CVD defaults by trade.</p>
          <Link to="/admin/tariffs"><Button className="bg-primary hover:bg-primary/90 gap-2">Open Tariff Defaults <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>
      )}

      {tab === "notifications" && (
        <div className="space-y-5">
          {[
            { key: "rfq_response", label: "Email on RFQ response", desc: "Get notified when a supplier responds to your RFQ" },
            { key: "doc_expired", label: "Email on expired supplier document", desc: "Alert when a COI, W-9, or license expires" },
            { key: "po_status", label: "Email on PO status change", desc: "Get notified when a PO moves to a new stage" },
          ].map(n => (
            <div key={n.key} className="flex items-start justify-between gap-4 border border-border rounded-xl p-4">
              <div>
                <p className="font-medium text-sm">{n.label}</p>
                <p className="text-xs text-concrete mt-0.5">{n.desc}</p>
              </div>
              <Switch checked={notifs[n.key]} onCheckedChange={v => setNotifs(p => ({...p, [n.key]: v}))} />
            </div>
          ))}
          <p className="text-xs text-concrete">Notification preferences are saved locally per session.</p>
        </div>
      )}

      {tab === "integrations" && (
        <div className="space-y-4">
          {INTEGRATION_CARDS.map(card => (
            <div key={card.name} className="border border-border rounded-xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">{card.name}</p>
                <p className="text-xs text-concrete mt-0.5">{card.desc}</p>
              </div>
              <Button variant="outline" size="sm" disabled>Connect (coming soon)</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}