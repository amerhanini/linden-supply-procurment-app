import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import MonoValue from "@/components/brand/MonoValue";
import SavingsBadge from "@/components/brand/SavingsBadge";
import EmptyState from "@/components/brand/EmptyState";
import Logo from "@/components/brand/Logo";
import { FileText, Download, Loader2 } from "lucide-react";

export default function BidSheetTab({ projectId }) {
  const { data: bidSheets = [], isLoading } = useQuery({
    queryKey: ["bidSheets", projectId],
    queryFn: () => base44.entities.BidSheet.filter({ project_id: projectId }),
  });

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    select: data => data?.[0],
  });

  const latest = bidSheets[0];
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    const res = await base44.functions.invoke('generateBidSheetPdf', { project_id: projectId });
    const { signed_url } = res.data;
    window.open(signed_url, '_blank');
    setDownloading(false);
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (!latest) {
    return (
      <EmptyState
        icon={FileText}
        title="No bid sheet generated"
        description="Once quotes are received and landed costs calculated, generate a bid sheet to compare Linden pricing vs. local baseline."
      />
    );
  }

  return (
    <div>
      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <Logo size="sm" />
              <CardTitle className="mt-3 text-lg">{project?.name || "Project"} — Bid Sheet</CardTitle>
              <p className="text-xs text-concrete mt-1">
                {project?.address} · Generated {new Date(latest.created_date).toLocaleDateString()}
              </p>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={handleDownload} disabled={downloading}>
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {downloading ? 'Generating…' : 'Download Bid Sheet'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-paper">
                <TableHead className="font-display text-xs uppercase">Trade</TableHead>
                <TableHead className="text-right font-display text-xs uppercase">Linden Landed</TableHead>
                <TableHead className="text-right font-display text-xs uppercase">Local Baseline</TableHead>
                <TableHead className="text-right font-display text-xs uppercase">Savings</TableHead>
                <TableHead className="text-right font-display text-xs uppercase">%</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(latest.trade_breakdown || []).map((row, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium capitalize">{row.trade?.replace(/_/g, " ")}</TableCell>
                  <TableCell className="text-right">
                    <MonoValue className="text-sm">{row.linden_total || 0}</MonoValue>
                  </TableCell>
                  <TableCell className="text-right">
                    <MonoValue className="text-sm text-concrete">{row.local_baseline_total || 0}</MonoValue>
                    {row.baseline_source && <span className="block text-[10px] text-concrete">{row.baseline_source}</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <MonoValue className="text-sm text-pass">{row.savings_amount || 0}</MonoValue>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-mono-num text-sm text-pass">{(row.savings_pct || 0).toFixed(1)}%</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Totals */}
          <div className="border-t-2 border-foreground p-5 bg-paper">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-concrete font-display uppercase">Linden Total</p>
                <MonoValue className="text-xl font-bold text-primary">{latest.linden_total || 0}</MonoValue>
              </div>
              <div>
                <p className="text-xs text-concrete font-display uppercase">Local Baseline</p>
                <MonoValue className="text-xl font-bold text-concrete">{latest.local_baseline_total || 0}</MonoValue>
              </div>
              <div>
                <p className="text-xs text-concrete font-display uppercase">Total Savings</p>
                <MonoValue className="text-xl font-bold text-pass">{latest.savings_total || 0}</MonoValue>
              </div>
              <div>
                <p className="text-xs text-concrete font-display uppercase">Savings %</p>
                <span className="text-xl font-bold font-mono-num text-pass">
                  {(latest.savings_pct || 0).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}