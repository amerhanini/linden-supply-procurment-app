import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { MessageSquare, Plus, ChevronDown, ChevronUp } from "lucide-react";

const MOCK_RFIS = [
  { id: "RFI-001", subject: "Clarification on door hardware spec at Unit Entry", status: "pending", asked_at: "2025-01-10", from: "GC PM" },
  { id: "RFI-002", subject: "Window rough opening tolerance for pre-fab steel frames", status: "completed", asked_at: "2025-01-07", from: "Estimator", answered_at: "2025-01-09" },
];

export default function RFIsTab({ projectId }) {
  const [expanded, setExpanded] = useState(null);
  const [showNew, setShowNew] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">RFI Log</h2>
        <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90" onClick={() => setShowNew(v => !v)}>
          <Plus className="w-4 h-4" /> New RFI
        </Button>
      </div>

      {showNew && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 space-y-3">
            <h3 className="font-semibold text-sm">New Request for Information</h3>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-concrete">Subject</Label>
              <Input placeholder="Brief subject line" />
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="bg-primary hover:bg-primary/90">Submit RFI</Button>
              <Button size="sm" variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {MOCK_RFIS.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No RFIs" description="Submit RFIs to architects, engineers, or trade partners." />
      ) : (
        <div className="space-y-2">
          {MOCK_RFIS.map(rfi => (
            <Card key={rfi.id} className="overflow-hidden">
              <CardContent className="p-0">
                <button
                  className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(expanded === rfi.id ? null : rfi.id)}
                >
                  <span className="font-mono-num text-xs text-concrete w-16 flex-shrink-0">{rfi.id}</span>
                  <span className="flex-1 font-medium text-sm">{rfi.subject}</span>
                  <span className="text-xs text-concrete">{rfi.from}</span>
                  <StatusBadge status={rfi.status} />
                  <span className="font-mono-num text-xs text-concrete">{rfi.asked_at}</span>
                  {expanded === rfi.id ? <ChevronUp className="w-4 h-4 text-concrete flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-concrete flex-shrink-0" />}
                </button>
                {expanded === rfi.id && (
                  <div className="px-5 pb-4 border-t border-border pt-3">
                    <p className="text-sm text-concrete">
                      {rfi.answered_at
                        ? `Answered ${rfi.answered_at}. See attached response.`
                        : "Awaiting response from architect."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}