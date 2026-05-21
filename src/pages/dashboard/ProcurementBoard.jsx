import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import MonoValue from "@/components/brand/MonoValue";
import {
  AlertTriangle, BarChart2, ClipboardList, Package, Send, Truck,
  CheckCircle2, FileText, Clock, Award, ArrowRight
} from "lucide-react";

const COLUMNS = [
  { id: "needs_rfq",       label: "Needs RFQ",            color: "bg-fail/10 border-fail/30",      textColor: "text-fail",    icon: AlertTriangle },
  { id: "rfq_awaiting",    label: "Awaiting Bids",         color: "bg-warn/10 border-warn/30",      textColor: "text-warn",    icon: Clock },
  { id: "bids_ready",      label: "Ready to Level",        color: "bg-signal/10 border-signal/30",  textColor: "text-signal",  icon: BarChart2 },
  { id: "awarded_pending", label: "Awarded / PO Pending",  color: "bg-purple-50 border-purple-200", textColor: "text-purple-600", icon: Award },
  { id: "po_active",       label: "PO Active",             color: "bg-blue-50 border-blue-200",     textColor: "text-blue-600",icon: Package },
  { id: "in_transit",      label: "In Transit",            color: "bg-teal-50 border-teal-200",     textColor: "text-teal-600",icon: Truck },
  { id: "delivered",       label: "Delivered ✓",           color: "bg-pass/10 border-pass/30",      textColor: "text-pass",    icon: CheckCircle2 },
];

function KanbanCard({ children, className = "" }) {
  return (
    <div className={`bg-card border border-border rounded-xl p-3 text-sm hover:shadow-sm transition-shadow ${className}`}>
      {children}
    </div>
  );
}

export default function ProcurementBoard() {
  const [filterProject, setFilterProject] = useState("");

  const { data: user } = useQuery({ queryKey: ["currentUser"], queryFn: () => base44.auth.me() });
  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.email],
    queryFn: () => base44.entities.Project.filter({ owner_email: user?.email }, "-created_date"),
    enabled: !!user?.email,
  });
  const { data: rfqs = [] } = useQuery({
    queryKey: ["all_rfqs"],
    queryFn: () => base44.entities.RFQ.list("-created_date", 200),
  });
  const { data: quotes = [] } = useQuery({
    queryKey: ["all_quotes"],
    queryFn: () => base44.entities.Quote.list("-created_date", 200),
  });
  const { data: pos = [] } = useQuery({
    queryKey: ["all_pos"],
    queryFn: () => base44.entities.PurchaseOrder.list("-created_date", 200),
  });
  const { data: shipments = [] } = useQuery({
    queryKey: ["all_shipments"],
    queryFn: () => base44.entities.Shipment.list("-created_date", 200),
  });
  const { data: takeoffItems = [] } = useQuery({
    queryKey: ["all_takeoffs"],
    queryFn: () => base44.entities.TakeoffItem.list("-created_date", 500),
  });

  const projectMap = projects.reduce((acc, p) => { acc[p.id] = p; return acc; }, {});
  const today = new Date();
  const thirtyDaysAgo = new Date(today - 30 * 86400000);

  // Filter helpers
  const filteredProjects = filterProject ? [projects.find(p => p.id === filterProject)].filter(Boolean) : projects;
  const filteredProjectIds = new Set(filteredProjects.map(p => p.id));

  const getProjectName = (pid) => projectMap[pid]?.name || "—";

  // Column data
  const needsRFQ = takeoffItems.filter(ti =>
    ti.status === "human_verified" &&
    ti.procurement_status === "not_started" &&
    filteredProjectIds.has(ti.project_id)
  );

  const rfqAwaiting = rfqs.filter(r =>
    r.status === "sent" &&
    (r.response_count || 0) < 2 &&
    filteredProjectIds.has(r.project_id)
  );

  const bidsReady = rfqs.filter(r => {
    const count = quotes.filter(q => q.rfq_id === r.id).length;
    return count >= 2 && filteredProjectIds.has(r.project_id);
  });

  const awardedPending = quotes.filter(q => {
    const hasPO = pos.some(p => p.quote_id === q.id);
    return !hasPO && filteredProjectIds.has(q.project_id);
  }).slice(0, 20);

  const poActive = pos.filter(p =>
    ["signed", "deposit_paid", "in_production"].includes(p.status) &&
    filteredProjectIds.has(p.project_id)
  );

  const inTransit = shipments.filter(s => {
    const eta = s.eta_newark ? new Date(s.eta_newark) : null;
    return eta && eta > today && filteredProjectIds.has(s.project_id);
  });

  const delivered = shipments.filter(s => {
    const d = s.delivered_at ? new Date(s.delivered_at) : null;
    return d && d > thirtyDaysAgo && filteredProjectIds.has(s.project_id);
  });

  const colData = {
    needs_rfq: needsRFQ,
    rfq_awaiting: rfqAwaiting,
    bids_ready: bidsReady,
    awarded_pending: awardedPending,
    po_active: poActive,
    in_transit: inTransit,
    delivered,
  };

  const atRiskCount = rfqAwaiting.filter(r => {
    const dl = r.deadline ? new Date(r.deadline) : null;
    return dl && dl < today;
  }).length;

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-display text-2xl md:text-3xl">Procurement Board</h1>
          <p className="text-sm text-concrete mt-1">Full-cycle status across all projects and trades</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={filterProject}
            onChange={e => setFilterProject(e.target.value)}
            className="text-sm border border-border rounded-lg px-3 py-2 bg-card"
          >
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {atRiskCount > 0 && (
        <div className="mb-6 bg-fail/10 border border-fail/30 rounded-xl px-4 py-3 flex items-center gap-2 text-fail text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span><strong>{atRiskCount} RFQ{atRiskCount !== 1 ? "s" : ""}</strong> past deadline with no responses — follow up immediately.</span>
        </div>
      )}

      {/* Kanban */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {COLUMNS.map(col => {
            const Icon = col.icon;
            const items = colData[col.id] || [];
            return (
              <div key={col.id} className="w-64 flex-shrink-0">
                <div className={`flex items-center gap-2 rounded-t-xl border border-b-0 px-3 py-2.5 ${col.color}`}>
                  <Icon className={`w-4 h-4 ${col.textColor}`} />
                  <span className={`text-xs font-semibold uppercase tracking-wider ${col.textColor}`}>{col.label}</span>
                  <span className={`ml-auto text-xs font-bold font-mono-num ${col.textColor}`}>{items.length}</span>
                </div>
                <div className={`min-h-48 border rounded-b-xl border-t-0 p-2 space-y-2 ${col.color}`}>
                  {items.length === 0 && (
                    <p className="text-xs text-concrete text-center py-6">No items</p>
                  )}

                  {col.id === "needs_rfq" && items.map(ti => (
                    <KanbanCard key={ti.id}>
                      <p className="font-medium text-xs leading-snug mb-1 truncate">{ti.spec_text || "Item"}</p>
                      <p className="text-[10px] text-concrete capitalize mb-2">{ti.trade} · {getProjectName(ti.project_id)}</p>
                      <p className="text-[10px] font-mono-num text-concrete">{ti.quantity} {ti.uom}</p>
                    </KanbanCard>
                  ))}

                  {col.id === "rfq_awaiting" && items.map(rfq => {
                    const deadline = rfq.deadline ? new Date(rfq.deadline) : null;
                    const overdue = deadline && deadline < today;
                    return (
                      <KanbanCard key={rfq.id} className={overdue ? "border-fail/40 bg-fail/5" : ""}>
                        <p className="font-medium text-xs capitalize mb-1">{rfq.trade?.replace(/_/g, " ")}</p>
                        <p className="text-[10px] text-concrete mb-2">{getProjectName(rfq.project_id)}</p>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-concrete">{rfq.distribution_list?.length || 0} contacted</span>
                          {deadline && <span className={overdue ? "text-fail font-semibold" : "text-concrete"}>{overdue ? "OVERDUE" : `Due ${deadline.toLocaleDateString()}`}</span>}
                        </div>
                      </KanbanCard>
                    );
                  })}

                  {col.id === "bids_ready" && items.map(rfq => {
                    const count = quotes.filter(q => q.rfq_id === rfq.id).length;
                    return (
                      <KanbanCard key={rfq.id}>
                        <p className="font-medium text-xs capitalize mb-1">{rfq.trade?.replace(/_/g, " ")}</p>
                        <p className="text-[10px] text-concrete mb-2">{getProjectName(rfq.project_id)}</p>
                        <Link to={`/projects/${rfq.project_id}/leveling/${rfq.trade}`}>
                          <Button size="sm" variant="outline" className="w-full text-[10px] h-6 gap-1">
                            <BarChart2 className="w-3 h-3" /> {count} bids — Level
                          </Button>
                        </Link>
                      </KanbanCard>
                    );
                  })}

                  {col.id === "awarded_pending" && items.map(q => (
                    <KanbanCard key={q.id}>
                      <p className="font-medium text-xs truncate mb-1">{q.supplier_name}</p>
                      <p className="text-[10px] text-concrete capitalize mb-2">{q.trade} · {getProjectName(q.project_id)}</p>
                      {q.total_fob && <MonoValue className="text-[10px] font-bold text-primary">{q.total_fob}</MonoValue>}
                    </KanbanCard>
                  ))}

                  {col.id === "po_active" && items.map(po => (
                    <KanbanCard key={po.id}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] font-mono-num text-concrete">PO #{po.id?.slice(-6)}</p>
                        <StatusBadge status={po.status} />
                      </div>
                      <p className="text-[10px] text-concrete">{getProjectName(po.project_id)}</p>
                      {po.total_amount && <MonoValue className="text-xs font-bold mt-1">{po.total_amount}</MonoValue>}
                    </KanbanCard>
                  ))}

                  {col.id === "in_transit" && items.map(s => (
                    <KanbanCard key={s.id}>
                      <p className="font-mono-num text-[10px] text-concrete mb-1">{s.container_number || "Container"}</p>
                      <StatusBadge status={s.customs_status} />
                      <div className="mt-2 text-[10px] text-concrete space-y-0.5">
                        {s.eta_newark && <p>ETA {new Date(s.eta_newark).toLocaleDateString()}</p>}
                        {s.drayage_carrier && <p>{s.drayage_carrier}</p>}
                      </div>
                    </KanbanCard>
                  ))}

                  {col.id === "delivered" && items.map(s => (
                    <KanbanCard key={s.id}>
                      <div className="flex items-center gap-1 text-pass text-[10px] font-semibold mb-1">
                        <CheckCircle2 className="w-3 h-3" /> Delivered
                      </div>
                      <p className="font-mono-num text-[10px] text-concrete">{s.container_number || "Container"}</p>
                      {s.delivered_at && <p className="text-[10px] text-concrete mt-0.5">{new Date(s.delivered_at).toLocaleDateString()}</p>}
                    </KanbanCard>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}