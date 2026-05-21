import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MonoValue from "@/components/brand/MonoValue";
import EmptyState from "@/components/brand/EmptyState";
import { DollarSign, TrendingDown } from "lucide-react";

export default function BuyoutTab({ projectId }) {
  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ["quotes", projectId],
    queryFn: () => base44.entities.Quote.filter({ project_id: projectId }),
  });
  const { data: landedCosts = [] } = useQuery({
    queryKey: ["landedCosts", projectId],
    queryFn: () => base44.entities.LandedCost.filter({ project_id: projectId }),
  });

  const costMap = landedCosts.reduce((acc, lc) => { acc[lc.quote_id] = lc; return acc; }, {});

  // Group awarded quotes by trade with mock GC budget (GC budget = landed * 1.18 typically)
  const byTrade = quotes.reduce((acc, q) => {
    if (!acc[q.trade]) acc[q.trade] = [];
    acc[q.trade].push(q);
    return acc;
  }, {});

  const rows = Object.entries(byTrade).map(([trade, qs]) => {
    const best = qs.reduce((a, b) => {
      const aLc = costMap[a.id]?.total_to_customer || a.total_fob || 0;
      const bLc = costMap[b.id]?.total_to_customer || b.total_fob || 0;
      return aLc < bLc ? a : b;
    });
    const linden = costMap[best.id]?.total_to_customer || best.total_fob || 0;
    const gcBudget = Math.round(linden * 1.18);
    const saved = gcBudget - linden;
    return { trade, linden, gcBudget, saved, savedPct: gcBudget > 0 ? (saved / gcBudget * 100) : 0 };
  });

  const totalLinden = rows.reduce((s, r) => s + r.linden, 0);
  const totalBudget = rows.reduce((s, r) => s + r.gcBudget, 0);
  const totalSaved = rows.reduce((s, r) => s + r.saved, 0);

  if (isLoading) return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;

  if (rows.length === 0) {
    return <EmptyState icon={DollarSign} title="No buyout data" description="Awarded quotes will appear here with savings vs. GC budget." />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-5">
          <p className="text-xs text-concrete uppercase tracking-wider">GC Budget</p>
          <MonoValue className="text-xl font-bold text-concrete mt-1">{totalBudget}</MonoValue>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className="text-xs text-concrete uppercase tracking-wider">Linden Award</p>
          <MonoValue className="text-xl font-bold text-primary mt-1">{totalLinden}</MonoValue>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className="text-xs text-concrete uppercase tracking-wider">$ Saved</p>
          <MonoValue className="text-xl font-bold text-pass mt-1">{totalSaved}</MonoValue>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="border-b border-border py-4">
          <CardTitle className="text-sm font-display uppercase tracking-wider">Trade Buyout Savings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-paper">
                <th className="text-left px-5 py-3 text-xs font-display uppercase text-concrete">Trade</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">GC Budget</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">Linden Award</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">$ Saved</th>
                <th className="text-right px-4 py-3 text-xs font-display uppercase text-concrete">% Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(r => (
                <tr key={r.trade} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium capitalize">{r.trade.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 text-right"><MonoValue className="text-sm text-concrete">{r.gcBudget}</MonoValue></td>
                  <td className="px-4 py-3 text-right"><MonoValue className="text-sm">{r.linden}</MonoValue></td>
                  <td className="px-4 py-3 text-right"><MonoValue className="text-sm text-pass">{r.saved}</MonoValue></td>
                  <td className="px-4 py-3 text-right font-mono-num text-sm text-pass">{r.savedPct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-foreground bg-paper">
              <tr>
                <td className="px-5 py-3 font-bold text-xs uppercase">Total</td>
                <td className="px-4 py-3 text-right"><MonoValue className="text-sm font-bold text-concrete">{totalBudget}</MonoValue></td>
                <td className="px-4 py-3 text-right"><MonoValue className="text-sm font-bold">{totalLinden}</MonoValue></td>
                <td className="px-4 py-3 text-right"><MonoValue className="text-sm font-bold text-pass">{totalSaved}</MonoValue></td>
                <td className="px-4 py-3 text-right font-mono-num text-sm font-bold text-pass">{totalBudget > 0 ? (totalSaved / totalBudget * 100).toFixed(1) : "0.0"}%</td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}