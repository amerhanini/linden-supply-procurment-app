import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

const severityIcons = {
  info: Info,
  warning: AlertTriangle,
  critical: ShieldAlert,
};

const severityStyles = {
  info: "border-l-signal bg-signal/5",
  warning: "border-l-warn bg-warn/5",
  critical: "border-l-fail bg-fail/5",
};

export default function RiskAlertsWidget() {
  const { data: alerts = [] } = useQuery({
    queryKey: ["riskAlerts"],
    queryFn: () => base44.entities.RiskAlert.filter({ active: true }),
  });

  // Built-in alerts
  const builtInAlerts = [];
  const sec122Expiry = new Date("2026-07-24");
  const daysToExpiry = Math.ceil((sec122Expiry - new Date()) / (1000 * 60 * 60 * 24));
  if (daysToExpiry > 0 && daysToExpiry <= 60) {
    builtInAlerts.push({
      id: "sec122",
      title: "Section 122 Expiration",
      description: `Section 122 tariffs (10% baseline) set to expire in ${daysToExpiry} days (Jul 24, 2026) unless renewed.`,
      severity: daysToExpiry <= 30 ? "critical" : "warning",
    });
  }

  const allAlerts = [...builtInAlerts, ...alerts];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-display uppercase tracking-wider text-concrete flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Risk Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 pt-0">
        {allAlerts.length === 0 ? (
          <p className="text-sm text-concrete py-4 text-center">No active alerts</p>
        ) : (
          allAlerts.map(alert => {
            const Icon = severityIcons[alert.severity] || Info;
            return (
              <div key={alert.id} className={`border-l-2 rounded-r-lg p-3 ${severityStyles[alert.severity] || severityStyles.info}`}>
                <div className="flex items-start gap-2">
                  <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-concrete mt-0.5">{alert.description}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}