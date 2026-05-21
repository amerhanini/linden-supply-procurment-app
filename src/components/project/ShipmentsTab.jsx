import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Ship, MapPin, Calendar } from "lucide-react";

export default function ShipmentsTab({ projectId }) {
  const { data: shipments = [], isLoading } = useQuery({
    queryKey: ["shipments", projectId],
    queryFn: () => base44.entities.Shipment.filter({ project_id: projectId }),
  });

  if (isLoading) {
    return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (shipments.length === 0) {
    return (
      <EmptyState
        icon={Ship}
        title="No shipments in transit"
        description="Once a PO enters production and is shipped, container tracking information will appear here with ETA to Port Newark."
      />
    );
  }

  return (
    <div className="space-y-3">
      {shipments.map(shipment => (
        <Card key={shipment.id}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <Ship className="w-4 h-4 text-signal" />
                  <p className="font-medium font-mono-num">{shipment.container_number || "Container TBD"}</p>
                  <StatusBadge status={shipment.customs_status} />
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-concrete">
                  {shipment.etd && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> ETD: {new Date(shipment.etd).toLocaleDateString()}
                    </span>
                  )}
                  {shipment.eta_newark && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> ETA Newark: {new Date(shipment.eta_newark).toLocaleDateString()}
                    </span>
                  )}
                  {shipment.drayage_carrier && <span>Drayage: {shipment.drayage_carrier}</span>}
                </div>
              </div>
              {shipment.delivered_at && (
                <span className="text-xs text-pass font-medium">
                  Delivered {new Date(shipment.delivered_at).toLocaleDateString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}