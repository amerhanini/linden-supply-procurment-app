import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";

const ACTION_STYLES = {
  CREATE: "bg-pass/10 text-pass", UPDATE: "bg-signal/10 text-signal",
  DELETE: "bg-fail/10 text-fail", PUBLISH: "bg-primary/10 text-primary",
  UNPUBLISH: "bg-muted text-concrete", LOGIN: "bg-muted text-concrete", LOGOUT: "bg-muted text-concrete",
};

export default function AuditLogPage() {
  const [filterActor, setFilterActor] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterAction, setFilterAction] = useState("All");

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["auditLogs"],
    queryFn: () => base44.entities.AuditLog.list("-at", 500),
  });

  const filtered = logs.filter(l => {
    const matchActor = !filterActor || l.actor_email?.toLowerCase().includes(filterActor.toLowerCase());
    const matchType = filterType === "All" || l.entity_type === filterType;
    const matchAction = filterAction === "All" || l.action === filterAction;
    return matchActor && matchType && matchAction;
  });

  const entityTypes = [...new Set(logs.map(l => l.entity_type).filter(Boolean))];

  const exportCSV = () => {
    const rows = [["Actor", "Entity Type", "Entity ID", "Action", "At"]];
    filtered.forEach(l => rows.push([l.actor_email || "", l.entity_type || "", l.entity_id || "", l.action || "", l.at || ""]));
    const csv = rows.map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "audit-log.csv";
    a.click();
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-display text-2xl md:text-3xl">Audit Log</h1>
          <p className="text-sm text-concrete mt-1">{filtered.length} entries</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={exportCSV}>
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <Input placeholder="Filter by actor email…" value={filterActor} onChange={e => setFilterActor(e.target.value)} className="w-52" />
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Types</SelectItem>
            {entityTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Actions</SelectItem>
            {["CREATE","UPDATE","DELETE","PUBLISH","UNPUBLISH","LOGIN","LOGOUT"].map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">Actor</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">Entity</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">Action</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-concrete uppercase tracking-wider">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr><td colSpan={4} className="text-center py-12 text-concrete text-sm">No audit log entries yet.</td></tr>
              )}
              {filtered.map(log => (
                <tr key={log.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 text-xs text-concrete">{log.actor_email || "System"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium">{log.entity_type}</span>
                    {log.entity_id && <span className="text-[10px] text-concrete ml-1 font-mono-num">{log.entity_id.slice(-6)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${ACTION_STYLES[log.action] || "bg-muted text-concrete"}`}>{log.action}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-concrete">
                    {log.at ? new Date(log.at).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}