import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { FileCheck, Plus, Upload } from "lucide-react";

const MOCK_SUBMITTALS = [
  { id: "1", type: "shop_drawing", trade: "doors", description: "Door Schedule SD-01", status: "pending", submitted_at: "2025-01-10" },
  { id: "2", type: "mill_cert", trade: "steel", description: "ASTM A992 Mill Certificate", status: "completed", submitted_at: "2025-01-08", approved_at: "2025-01-09" },
  { id: "3", type: "spec", trade: "windows", description: "Window System Specification", status: "pending", submitted_at: "2025-01-11" },
];

const TYPE_LABELS = { shop_drawing: "Shop Drawing", mill_cert: "Mill Cert", spec: "Specification", sample: "Sample" };

export default function SubmittalsTab({ projectId }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Submittal Log</h2>
        <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> New Submittal
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-paper">
                <th className="text-left px-5 py-3 text-xs font-display uppercase text-concrete">Description</th>
                <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Type</th>
                <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Trade</th>
                <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Submitted</th>
                <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_SUBMITTALS.map(s => (
                <tr key={s.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium">{s.description}</td>
                  <td className="px-4 py-3 text-center text-xs text-concrete">{TYPE_LABELS[s.type] || s.type}</td>
                  <td className="px-4 py-3 text-center capitalize text-concrete">{s.trade}</td>
                  <td className="px-4 py-3 text-center font-mono-num text-xs text-concrete">{s.submitted_at}</td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}