import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import MonoValue from "@/components/brand/MonoValue";
import EmptyState from "@/components/brand/EmptyState";
import { FileDiff, Plus } from "lucide-react";

const MOCK_COS = [
  { id: "CO-001", description: "Added fire-rated door upgrade at stairwell", delta_price: 8400, delta_schedule_days: 5, tariff_impact: 1200, status: "pending" },
  { id: "CO-002", description: "Window spec change to hurricane-rated glazing", delta_price: 14500, delta_schedule_days: 8, tariff_impact: 2100, status: "approved" },
];

export default function ChangeOrdersTab({ projectId }) {
  if (MOCK_COS.length === 0) {
    return <EmptyState icon={FileDiff} title="No change orders" description="Change orders linked to purchase orders will appear here." />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Change Orders</h2>
        <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90"><Plus className="w-4 h-4" /> New CO</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-paper">
                <th className="text-left px-5 py-3 text-xs font-display uppercase text-concrete">CO #</th>
                <th className="text-left px-4 py-3 text-xs font-display uppercase text-concrete">Description</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">Δ Price</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">Δ Days</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">Tariff Δ</th>
                <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_COS.map(co => (
                <tr key={co.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono-num text-xs font-semibold">{co.id}</td>
                  <td className="px-4 py-3 max-w-xs">{co.description}</td>
                  <td className="px-4 py-3 text-right"><MonoValue className="text-sm text-warn">+{co.delta_price}</MonoValue></td>
                  <td className="px-4 py-3 text-right font-mono-num text-xs text-warn">+{co.delta_schedule_days}d</td>
                  <td className="px-4 py-3 text-right"><MonoValue className="text-sm text-concrete">{co.tariff_impact}</MonoValue></td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={co.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}