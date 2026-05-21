import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { ClipboardList, Plus, CheckCircle2 } from "lucide-react";

const MOCK_ITEMS = [
  { id: "P-001", trade: "doors", location: "Unit 2B Entry", description: "Door closer adjustment — unit not closing fully", status: "pending", due_date: "2025-02-01" },
  { id: "P-002", trade: "windows", location: "Unit 4A Living", description: "Window hardware scratched during install", status: "pending", due_date: "2025-02-03" },
  { id: "P-003", trade: "flooring", location: "Corridor Level 2", description: "Grout line inconsistency at threshold", status: "completed", due_date: "2025-01-25" },
];

export default function PunchListTab({ projectId }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Punch List</h2>
          <p className="text-xs text-concrete mt-0.5">{MOCK_ITEMS.filter(i => i.status === "pending").length} open items</p>
        </div>
        <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90"><Plus className="w-4 h-4" /> Add Item</Button>
      </div>

      {MOCK_ITEMS.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Punch list is clean" description="Items will appear here as the project approaches completion." />
      ) : (
        <div className="space-y-2">
          {MOCK_ITEMS.map(item => (
            <Card key={item.id} className={item.status === "completed" ? "opacity-60" : ""}>
              <CardContent className="p-4 flex items-start gap-4">
                <CheckCircle2 className={`w-5 h-5 mt-0.5 flex-shrink-0 ${item.status === "completed" ? "text-pass" : "text-concrete"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono-num text-xs text-concrete">{item.id}</span>
                    <span className="text-xs bg-muted px-1.5 py-0.5 rounded capitalize">{item.trade}</span>
                  </div>
                  <p className="text-sm font-medium">{item.description}</p>
                  <p className="text-xs text-concrete mt-0.5">{item.location}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-mono-num text-xs text-concrete">{item.due_date}</span>
                  <StatusBadge status={item.status} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}