import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyState from "@/components/brand/EmptyState";
import { Users, UserPlus, Mail, Shield, Clock } from "lucide-react";

const ROLES = [
  { value: "gc_project_manager", label: "GC Project Manager" },
  { value: "estimator", label: "Estimator" },
  { value: "trade_partner", label: "Trade Partner" },
  { value: "investor_owner_rep", label: "Investor / Owner Rep" },
  { value: "architect", label: "Architect" },
];

const roleLabel = (r) => ROLES.find(x => x.value === r)?.label || r?.replace(/_/g, " ") || "Member";

export default function TeamTab({ projectId }) {
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("estimator");
  const [inviting, setInviting] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    select: d => d?.[0],
  });

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const handleInvite = async () => {
    if (!email) return;
    setInviting(true);
    await base44.users.inviteUser(email, "user");
    setInviteSent(true);
    setInviting(false);
    setEmail("");
    setTimeout(() => setInviteSent(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Project Team</h2>
          <p className="text-sm text-concrete mt-0.5">Manage access and roles for this project.</p>
        </div>
        <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90" onClick={() => setShowInvite(v => !v)}>
          <UserPlus className="w-4 h-4" /> Invite Member
        </Button>
      </div>

      {showInvite && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 space-y-4">
            <h3 className="font-semibold text-sm">Invite Team Member</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-concrete">Email Address</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="contractor@email.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-concrete">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="bg-primary hover:bg-primary/90 gap-1.5" onClick={handleInvite} disabled={inviting || !email}>
                <Mail className="w-4 h-4" />
                {inviting ? "Sending…" : inviteSent ? "Invitation Sent" : "Send Invitation"}
              </Button>
              <Button variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Owner */}
      <Card>
        <CardHeader className="border-b border-border py-4">
          <CardTitle className="text-sm font-display uppercase tracking-wider">Current Members</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {/* Owner row */}
            <div className="px-5 py-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-primary">{currentUser?.full_name?.[0] || "O"}</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{currentUser?.full_name || "Project Owner"}</p>
                <p className="text-xs text-concrete">{currentUser?.email || project?.owner_email}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs text-primary font-medium">Project Owner</span>
              </div>
            </div>

            {/* Placeholder for ProjectMember records */}
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-concrete">Additional members will appear here once invited.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit log placeholder */}
      <Card>
        <CardHeader className="border-b border-border py-4">
          <CardTitle className="text-sm font-display uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4" /> Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="space-y-3">
            {[
              { action: "Project created", time: "Today" },
              { action: "Plans uploaded", time: "Today" },
              { action: "Takeoff items generated by AI", time: "Today" },
            ].map((entry, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                <span className="flex-1 text-concrete">{entry.action}</span>
                <span className="text-xs text-concrete">{entry.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}