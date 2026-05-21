import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyState from "@/components/brand/EmptyState";
import { Calendar, AlertTriangle } from "lucide-react";

const MILESTONES = [
  { name: "Steel Delivery", date: "2025-02-15", at_risk: false, materials: ["Structural Steel — A992"] },
  { name: "Door & Frame Delivery", date: "2025-02-28", at_risk: true, materials: ["Door Frames — UL 10C", "Hardware Sets"] },
  { name: "Window Installation", date: "2025-03-10", at_risk: false, materials: ["Curtain Wall Panels", "Glazing SGCC"] },
  { name: "Kitchen Package Delivery", date: "2025-03-20", at_risk: false, materials: ["Kitchen Cabinets", "Countertops"] },
  { name: "Flooring Install", date: "2025-04-01", at_risk: false, materials: ["Tile", "LVT"] },
  { name: "Final Punch + CO", date: "2025-05-01", at_risk: false, materials: [] },
];

const TODAY = new Date("2025-01-20");

function GanttBar({ milestone, idx }) {
  const date = new Date(milestone.date);
  const daysFromNow = Math.ceil((date - TODAY) / (1000 * 60 * 60 * 24));
  const maxDays = 110;
  const pct = Math.min(100, Math.max(4, (daysFromNow / maxDays) * 100));

  return (
    <div className="flex items-center gap-4 py-3 border-b border-border last:border-0">
      <div className="w-44 flex-shrink-0">
        <div className="flex items-center gap-1.5">
          {milestone.at_risk && <AlertTriangle className="w-3.5 h-3.5 text-warn flex-shrink-0" />}
          <span className={`text-sm font-medium ${milestone.at_risk ? "text-warn" : ""}`}>{milestone.name}</span>
        </div>
        <span className="font-mono-num text-xs text-concrete">{milestone.date}</span>
      </div>
      <div className="flex-1 relative h-6">
        <div className="absolute inset-y-0 left-0 right-0 bg-muted rounded" />
        <div
          className={`absolute inset-y-1 left-0 rounded ${milestone.at_risk ? "bg-warn" : "bg-signal"}`}
          style={{ width: `${pct}%` }}
        />
        <span className="absolute inset-y-0 right-2 flex items-center text-[10px] font-mono-num text-concrete">
          {daysFromNow > 0 ? `${daysFromNow}d` : "PAST"}
        </span>
      </div>
      <div className="w-48 flex-shrink-0 text-xs text-concrete truncate">
        {milestone.materials.slice(0, 2).join(", ") || "—"}
      </div>
    </div>
  );
}

export default function ScheduleTab({ projectId }) {
  const atRisk = MILESTONES.filter(m => m.at_risk);

  return (
    <div className="space-y-5">
      {atRisk.length > 0 && (
        <Card className="border-warn/30 bg-warn/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-warn mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-warn">{atRisk.length} milestone{atRisk.length > 1 ? "s" : ""} at schedule risk</p>
              <p className="text-xs text-concrete mt-0.5">{atRisk.map(m => m.name).join(", ")} — order now to avoid delays.</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="border-b border-border py-4">
          <CardTitle className="text-sm font-display uppercase tracking-wider">Material Milestones — 3-Week Lookahead</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {MILESTONES.map((m, i) => <GanttBar key={i} milestone={m} idx={i} />)}
        </CardContent>
      </Card>
    </div>
  );
}