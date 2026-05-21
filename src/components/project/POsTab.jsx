import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import MonoValue from "@/components/brand/MonoValue";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { ClipboardList } from "lucide-react";

export default function POsTab({ projectId }) {
  const { data: pos = [], isLoading } = useQuery({
    queryKey: ["purchaseOrders", projectId],
    queryFn: () => base44.entities.PurchaseOrder.filter({ project_id: projectId }),
  });

  if (isLoading) {
    return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (pos.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No purchase orders"
        description="Award a quote from the Quotes tab to generate a purchase order. You'll sign it and submit a deposit to start production."
      />
    );
  }

  return (
    <div className="space-y-3">
      {pos.map(po => (
        <Card key={po.id}>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <p className="font-medium font-mono-num">PO-{po.id?.slice(0, 8).toUpperCase()}</p>
                <StatusBadge status={po.status} />
              </div>
              <div className="flex items-center gap-4 text-xs text-concrete mt-1">
                {po.signed_at && <span>Signed {new Date(po.signed_at).toLocaleDateString()}</span>}
                {po.deposit_paid_at && <span>Deposit paid {new Date(po.deposit_paid_at).toLocaleDateString()}</span>}
              </div>
            </div>
            <div className="text-right">
              <MonoValue className="text-lg font-bold">{po.total_amount || 0}</MonoValue>
              {po.balance_due > 0 && (
                <p className="text-xs text-warn font-mono-num mt-0.5">
                  Balance: ${po.balance_due.toLocaleString()}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}