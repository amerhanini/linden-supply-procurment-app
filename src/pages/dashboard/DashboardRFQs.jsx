import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Send, Clock, Users, FileText, AlertTriangle, FolderOpen, Package, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardRFQs() {
  const { data: rfqs = [], isLoading } = useQuery({
    queryKey: ["allRfqs"],
    queryFn: () => base44.entities.RFQ.list("-created_date", 100),
  });
  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list(),
  });

  const projectMap = projects.reduce((acc, p) => { acc[p.id] = p; return acc; }, {});
  const open = rfqs.filter(r => r.status === "sent");
  const overdue = open.filter(r => r.deadline && new Date(r.deadline) < new Date());
  const responseRate = rfqs.length
    ? Math.round(rfqs.reduce((s, r) => s + (r.response_count || 0), 0) / rfqs.length * 100) / 100
    : 0;

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-display text-2xl md:text-3xl">Portfolio RFQ Tracker</h1>
        <p className="text-sm text-concrete mt-1">All open requests for quotation across your projects.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
        { label: "Total RFQs", value: rfqs.length, Ic: FileText },
        { label: "Open", value: open.length, Ic: Send },
        { label: "Overdue", value: overdue.length, Ic: AlertTriangle, danger: true },
        { label: "Avg Responses", value: responseRate.toFixed(1), Ic: Users },
        ].map(({ label, value, Ic: Icon, danger }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-concrete uppercase tracking-wider">{label}</p>
                  <p className={`text-2xl font-bold font-mono-num mt-1 ${danger && value > 0 ? "text-fail" : ""}`}>{value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${danger && value > 0 ? "bg-fail/10" : "bg-muted"}`}>
                  <Icon className={`w-5 h-5 ${danger && value > 0 ? "text-fail" : "text-concrete"}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {rfqs.length === 0 ? (
        <EmptyState icon={Send} title="No RFQs yet" description="RFQs will appear here once they are created from project takeoff." />
      ) : (
        <Card>
          <CardHeader className="border-b border-border py-4">
            <CardTitle className="text-sm font-display uppercase tracking-wider">All RFQs</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {rfqs.map(rfq => {
                const proj = projectMap[rfq.project_id];
                const isOverdue = rfq.deadline && new Date(rfq.deadline) < new Date() && rfq.status === "sent";
                return (
                  <div key={rfq.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium capitalize">{rfq.trade?.replace(/_/g, " ")}</span>
                        <StatusBadge status={rfq.status} />
                        {isOverdue && <span className="text-[10px] font-bold text-fail bg-fail/10 px-1.5 py-0.5 rounded">OVERDUE</span>}
                      </div>
                      {proj && (
                        <Link to={`/projects/${proj.id}?tab=rfqs`} className="text-xs text-concrete hover:text-primary transition-colors">
                          {proj.name}
                        </Link>
                      )}
                    </div>
                    <div className="flex items-center gap-6 text-xs text-concrete flex-shrink-0">
                      <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" />{rfq.items?.length || 0} items</span>
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{rfq.response_count || 0} responses</span>
                      {rfq.deadline && (
                        <span className={`flex items-center gap-1 ${isOverdue ? "text-fail" : ""}`}>
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(rfq.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}