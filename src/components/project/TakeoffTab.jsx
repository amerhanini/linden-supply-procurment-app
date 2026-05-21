import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/brand/StatusBadge";
import ConfidenceBadge from "@/components/brand/ConfidenceBadge";
import EmptyState from "@/components/brand/EmptyState";
import { FileSearch, CheckCircle2, XCircle, Edit2, Save } from "lucide-react";

export default function TakeoffTab({ projectId }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["takeoffItems", projectId],
    queryFn: () => base44.entities.TakeoffItem.filter({ project_id: projectId }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TakeoffItem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["takeoffItems", projectId] });
      setEditingId(null);
    },
  });

  // Group by trade
  const byTrade = items.reduce((acc, item) => {
    const t = item.trade || "Uncategorized";
    if (!acc[t]) acc[t] = [];
    acc[t].push(item);
    return acc;
  }, {});

  const handleApprove = (item) => {
    updateMutation.mutate({ id: item.id, data: { status: "human_verified" } });
  };

  const handleReject = (item) => {
    updateMutation.mutate({ id: item.id, data: { status: "rejected" } });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({ quantity: item.quantity, spec_text: item.spec_text, uom: item.uom });
  };

  const saveEdit = (item) => {
    updateMutation.mutate({ id: item.id, data: { ...editForm, quantity: Number(editForm.quantity) } });
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={FileSearch}
        title="No takeoff items yet"
        description="Upload plan sets in the Plans tab. Our AI will extract items trade by trade and they'll appear here for review."
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 text-sm text-concrete">
        <span className="font-mono-num">{items.length} items</span>
        <span className="font-mono-num text-pass">{items.filter(i => i.status === "human_verified").length} verified</span>
        <span className="font-mono-num text-warn">{items.filter(i => i.status === "ai_draft").length} pending</span>
      </div>

      {Object.entries(byTrade).map(([trade, tradeItems]) => (
        <div key={trade}>
          <h3 className="text-display text-sm mb-3 text-concrete">{trade}</h3>
          <div className="space-y-2">
            {tradeItems.map(item => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  {editingId === item.id ? (
                    <div className="space-y-3">
                      <Input value={editForm.spec_text} onChange={e => setEditForm(f => ({ ...f, spec_text: e.target.value }))} placeholder="Specification" />
                      <div className="flex gap-3">
                        <Input type="number" value={editForm.quantity} onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))} className="w-28 font-mono-num" />
                        <Input value={editForm.uom} onChange={e => setEditForm(f => ({ ...f, uom: e.target.value }))} className="w-20" placeholder="UOM" />
                        <Button size="sm" onClick={() => saveEdit(item)} className="gap-1">
                          <Save className="w-3.5 h-3.5" /> Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.spec_text || item.category}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-concrete">
                          <span className="font-mono-num font-semibold text-foreground">{item.quantity} {item.uom}</span>
                          {item.source_sheet && <span>Sheet: {item.source_sheet}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                       <ConfidenceBadge score={item.confidence_score} />
                       <StatusBadge status={item.status} />
                       {item.procurement_status && item.procurement_status !== "not_started" && (
                         <StatusBadge status={item.procurement_status} />
                       )}
                        {item.status === "ai_draft" && (
                          <div className="flex items-center gap-1 ml-2">
                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(item)}>
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-pass hover:text-pass" onClick={() => handleApprove(item)}>
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-fail hover:text-fail" onClick={() => handleReject(item)}>
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}