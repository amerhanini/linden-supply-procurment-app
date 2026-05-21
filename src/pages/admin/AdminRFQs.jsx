import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Send, Clock, Users } from "lucide-react";

export default function AdminRFQs() {
  const { data: rfqs = [], isLoading } = useQuery({
    queryKey: ["allRFQs"],
    queryFn: () => base44.entities.RFQ.list("-created_date"),
  });

  if (isLoading) {
    return <div className="p-10 flex justify-center"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <h1 className="text-display text-2xl mb-2">All RFQs</h1>
      <p className="text-sm text-concrete mb-8">{rfqs.length} total RFQs across all projects</p>

      {rfqs.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No RFQs yet"
          description="RFQs will appear here as customers verify takeoff items and send to the network."
        />
      ) : (
        <div className="space-y-3">
          {rfqs.map(rfq => (
            <Card key={rfq.id}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="font-semibold capitalize">{rfq.trade?.replace(/_/g, " ")}</span>
                    <StatusBadge status={rfq.status} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-concrete mt-1">
                    <span className="font-mono-num">{rfq.items?.length || 0} items</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {rfq.distribution_list?.length || 0} suppliers</span>
                    {rfq.deadline && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(rfq.deadline).toLocaleDateString()}</span>}
                  </div>
                </div>
                <span className="font-mono-num text-sm text-signal">{rfq.response_count || 0} responses</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}