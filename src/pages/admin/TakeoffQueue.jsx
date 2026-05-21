import React from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import ConfidenceBadge from "@/components/brand/ConfidenceBadge";
import EmptyState from "@/components/brand/EmptyState";
import { FileSearch, CheckCircle2, XCircle, SplitSquareHorizontal } from "lucide-react";

export default function TakeoffQueue() {
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["takeoffQueue"],
    queryFn: async () => {
      const all = await base44.entities.TakeoffItem.filter({ status: "ai_draft" }, "created_date");
      return all.filter(i => (i.confidence_score || 0) < 0.92);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TakeoffItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["takeoffQueue"] }),
  });

  if (isLoading) {
    return <div className="p-10 flex justify-center"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <h1 className="text-display text-2xl mb-2">Takeoff Review Queue</h1>
      <p className="text-sm text-concrete mb-8">Items with confidence below 92% requiring human verification. Oldest first.</p>

      {items.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title="Queue is empty"
          description="All AI-extracted items are either high-confidence or have been reviewed. Check back when new plan sets are processed."
        />
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-display uppercase text-concrete">{item.trade}</span>
                      <ConfidenceBadge score={item.confidence_score} />
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="font-medium">{item.spec_text || item.category}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-concrete">
                      <span className="font-mono-num font-semibold text-foreground">{item.quantity} {item.uom}</span>
                      {item.source_sheet && <span>Sheet: {item.source_sheet}</span>}
                      {item.notes && <span className="text-warn">Note: {item.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/admin/takeoff/${item.id}`}>
                      <Button size="sm" variant="outline" className="gap-1">
                        <SplitSquareHorizontal className="w-4 h-4" /> Review
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      className="bg-pass/10 text-pass hover:bg-pass/20 gap-1"
                      onClick={() => updateMutation.mutate({ id: item.id, data: { status: "human_verified" } })}
                    >
                      <CheckCircle2 className="w-4 h-4" /> Verify
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-fail hover:text-fail gap-1"
                      onClick={() => updateMutation.mutate({ id: item.id, data: { status: "rejected" } })}
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}