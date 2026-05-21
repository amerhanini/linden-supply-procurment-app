import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { UserPlus, RefreshCw, ShieldOff } from "lucide-react";
import { toast } from "sonner";

const ROLES = ["OWNER", "ADMIN", "INTERNAL", "VENDOR"];
const ROLE_STYLES = { OWNER: "bg-primary/10 text-primary", ADMIN: "bg-signal/10 text-signal", INTERNAL: "bg-warn/10 text-warn", VENDOR: "bg-muted text-concrete" };

export default function AdminUsers() {
  const qc = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("VENDOR");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users", "admin"],
    queryFn: () => base44.entities.User.list("-created_date", 200),
  });

  const { data: currentUser } = useQuery({ queryKey: ["currentUser"], queryFn: () => base44.auth.me() });
  const isOwner = currentUser?.role === "admin" || currentUser?.role === "OWNER";

  const updateRole = useMutation({
    mutationFn: ({ id, role }) => base44.entities.User.update(id, { role }),
    onSuccess: () => { qc.invalidateQueries(["users"]); toast("Role updated"); },
    onError: () => toast.error("Update failed"),
  });

  const handleInvite = async () => {
    await base44.users.inviteUser(inviteEmail, inviteRole === "OWNER" || inviteRole === "ADMIN" ? "admin" : "user");
    toast.success(`Invite sent to ${inviteEmail}`);
    setInviteOpen(false);
    setInviteEmail("");
  };

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-display text-2xl md:text-3xl">User Management</h1>
          <p className="text-sm text-concrete mt-1">{users.length} registered users</p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="bg-primary hover:bg-primary/90 gap-2">
          <UserPlus className="w-4 h-4" /> Invite User
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider hidden md:table-cell">Company</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">Role</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider hidden lg:table-cell">Verified</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.full_name || "—"}</p>
                    <p className="text-xs text-concrete">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-xs text-concrete">{u.company_name || "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    {isOwner ? (
                      <Select value={u.role || "VENDOR"} onValueChange={val => updateRole.mutate({ id: u.id, role: val })}>
                        <SelectTrigger className="h-7 w-28 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ROLES.map(r => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${ROLE_STYLES[u.role] || "bg-muted text-concrete"}`}>{u.role || "VENDOR"}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {u.verified
                      ? <Badge className="bg-pass/10 text-pass text-[10px]">Verified</Badge>
                      : <Badge className="bg-warn/10 text-warn text-[10px]">Unverified</Badge>
                    }
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      {!u.verified && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                          <RefreshCw className="w-3 h-3" /> Resend
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Invite User</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-xs">Email Address</Label>
              <Input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="user@company.com" />
            </div>
            <div>
              <Label className="text-xs">Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(isOwner ? ROLES : ["INTERNAL","VENDOR"]).map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button className="bg-primary hover:bg-primary/90" disabled={!inviteEmail} onClick={handleInvite}>Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}