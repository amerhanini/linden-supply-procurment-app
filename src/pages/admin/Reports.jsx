import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MonoValue from "@/components/brand/MonoValue";
import { BarChart3, DollarSign, TrendingDown, Clock, Target, Users } from "lucide-react";

export default function Reports() {
  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list(),
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ["allQuotes"],
    queryFn: () => base44.entities.Quote.list(),
  });

  const { data: takeoffItems = [] } = useQuery({
    queryKey: ["allTakeoffItems"],
    queryFn: () => base44.entities.TakeoffItem.list(),
  });

  const { data: manufacturers = [] } = useQuery({
    queryKey: ["manufacturers"],
    queryFn: () => base44.entities.Manufacturer.list(),
  });

  const totalGMV = projects.reduce((sum, p) => sum + (p.total_linden || 0), 0);
  const totalSavings = projects.reduce((sum, p) => sum + (p.total_savings || 0), 0);
  const avgSavingsPct = projects.filter(p => p.total_baseline > 0).length > 0
    ? (totalSavings / projects.reduce((sum, p) => sum + (p.total_baseline || 0), 0) * 100)
    : 0;
  const aiItems = takeoffItems.filter(i => i.status === "ai_draft" || i.status === "human_verified");
  const autoPromoted = aiItems.filter(i => (i.confidence_score || 0) >= 0.92).length;
  const aiAccuracy = aiItems.length > 0 ? (autoPromoted / aiItems.length * 100) : 0;

  const stats = [
    { label: "Gross Merch Value", value: totalGMV, icon: DollarSign, format: "money" },
    { label: "Total Savings Delivered", value: totalSavings, icon: TrendingDown, format: "money" },
    { label: "Avg Savings %", value: avgSavingsPct, icon: Target, format: "pct" },
    { label: "AI Takeoff Accuracy", value: aiAccuracy, icon: BarChart3, format: "pct" },
    { label: "Active Projects", value: projects.filter(p => p.status === "active").length, icon: Clock, format: "num" },
    { label: "Network Suppliers", value: manufacturers.length, icon: Users, format: "num" },
  ];

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      <h1 className="text-display text-2xl mb-2">Analytics</h1>
      <p className="text-sm text-concrete mb-8">Platform performance metrics</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-concrete font-display uppercase tracking-wider">{stat.label}</p>
                  {stat.format === "money" ? (
                    <MonoValue className="text-2xl font-bold mt-1">{stat.value}</MonoValue>
                  ) : stat.format === "pct" ? (
                    <p className="text-2xl font-bold font-mono-num mt-1">{stat.value.toFixed(1)}%</p>
                  ) : (
                    <p className="text-2xl font-bold font-mono-num mt-1">{stat.value}</p>
                  )}
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Trade Breakdown */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-sm font-display uppercase tracking-wider text-concrete">Quotes by Trade</CardTitle>
        </CardHeader>
        <CardContent>
          {(() => {
            const byTrade = quotes.reduce((acc, q) => {
              const t = q.trade || "other";
              if (!acc[t]) acc[t] = { count: 0, total: 0 };
              acc[t].count++;
              acc[t].total += q.total_fob || 0;
              return acc;
            }, {});
            const entries = Object.entries(byTrade).sort((a, b) => b[1].total - a[1].total);
            if (entries.length === 0) return <p className="text-sm text-concrete">No quote data yet.</p>;
            return (
              <div className="space-y-3">
                {entries.map(([trade, data]) => (
                  <div key={trade} className="flex items-center justify-between">
                    <div>
                      <span className="font-medium capitalize">{trade.replace(/_/g, " ")}</span>
                      <span className="text-xs text-concrete ml-2">{data.count} quotes</span>
                    </div>
                    <MonoValue className="text-sm font-semibold">{data.total}</MonoValue>
                  </div>
                ))}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}