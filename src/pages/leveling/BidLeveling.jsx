import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import MonoValue from "@/components/brand/MonoValue";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { ArrowLeft, ToggleLeft, ToggleRight, AlertTriangle, Award, ChevronDown, ChevronUp } from "lucide-react";

const FLAG_COLORS = {
  outlier: "bg-warn/10 text-warn border border-warn/20",
  missing: "bg-fail/10 text-fail border border-fail/20",
  cert_gap: "bg-fail/10 text-fail border border-fail/20",
  lead_risk: "bg-warn/10 text-warn border border-warn/20",
  spec_mismatch: "bg-warn/10 text-warn border border-warn/20",
  moq_overshoot: "bg-concrete/10 text-concrete border border-concrete/20",
};

function FlagTooltip({ flags }) {
  if (!flags || flags.length === 0) return null;
  return (
    <div className="absolute bottom-full left-0 z-50 mb-1 w-48 bg-ink text-paper text-[10px] rounded p-2 shadow-xl leading-relaxed pointer-events-none">
      {flags.map((f, i) => <p key={i}>• {f}</p>)}
    </div>
  );
}

function Cell({ value, flags = [], isSimple }) {
  const [hover, setHover] = useState(false);
  const hasFlagColor = flags.length > 0;
  return (
    <td
      className={`relative px-3 py-2.5 text-right font-mono-num text-xs border-r border-border/50 cursor-default ${hasFlagColor ? "bg-warn/5" : ""}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {hover && <FlagTooltip flags={flags} />}
      <span className={hasFlagColor ? "text-warn font-semibold" : ""}>{value}</span>
      {hasFlagColor && <AlertTriangle className="w-2.5 h-2.5 text-warn inline ml-1" />}
    </td>
  );
}

export default function BidLeveling() {
  const { id: projectId, trade } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [simpleMode, setSimpleMode] = useState(false);
  const [awardingQuote, setAwardingQuote] = useState(null);

  const { data: takeoffItems = [] } = useQuery({
    queryKey: ["takeoffItems", projectId, trade],
    queryFn: () => base44.entities.TakeoffItem.filter({ project_id: projectId, trade }),
  });

  const { data: rfqs = [] } = useQuery({
    queryKey: ["rfqs", projectId],
    queryFn: () => base44.entities.RFQ.filter({ project_id: projectId }),
  });

  const { data: allQuotes = [], isLoading } = useQuery({
    queryKey: ["quotes", projectId],
    queryFn: () => base44.entities.Quote.filter({ project_id: projectId }),
  });
  const quotes = allQuotes;

  const { data: landedCosts = [] } = useQuery({
    queryKey: ["landedCosts", projectId],
    queryFn: () => base44.entities.LandedCost.filter({ project_id: projectId }),
  });

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    select: d => d?.[0],
    enabled: !!projectId,
  });

  const tradeRfq = rfqs.find(r => r.trade === trade);
  const tradeQuotes = quotes.filter(q => q.rfq_id === tradeRfq?.id || q.trade === trade);
  const costMap = landedCosts.reduce((acc, lc) => { acc[lc.quote_id] = lc; return acc; }, {});

  const tradeName = trade?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const fmt = (n) => n != null ? `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 0 })}` : "—";

  // Compute per-item stats for outlier detection
  const getMedian = (arr) => {
    if (!arr.length) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };

  const getFlags = (item, quote, unitPrice) => {
    const allPricesForItem = tradeQuotes
      .map(q => q.line_items?.find(li => li.description === item.spec_text)?.unit_price)
      .filter(Boolean);
    const median = getMedian(allPricesForItem);
    const flags = [];
    if (unitPrice == null) flags.push("Item not quoted — filled at median for A2A");
    else if (median && Math.abs(unitPrice - median) / median > 0.15) flags.push(`Unit price ${unitPrice > median ? "+" : ""}${Math.round((unitPrice - median) / median * 100)}% vs. median`);
    if (quote.certifications_attached?.length === 0) flags.push("No certifications attached");
    if (quote.incoterm === "EXW") flags.push("EXW — freight normalization applied");
    return flags;
  };

  // A2A normalization
  const getA2A = (quote) => {
    let total = quote.total_fob || 0;
    let missing = 0;
    takeoffItems.forEach(item => {
      const li = quote.line_items?.find(l => l.description === item.spec_text);
      if (!li) {
        const allPrices = tradeQuotes
          .map(q => q.line_items?.find(l => l.description === item.spec_text)?.unit_price)
          .filter(Boolean);
        missing += getMedian(allPrices) * (item.quantity || 1);
      }
    });
    if (quote.incoterm === "EXW") total += 800; // normalize to FOB
    if (!quote.certifications_attached?.length) total += 500; // cert compliance cost
    return total + missing;
  };

  // Ranking
  const ranked = [...tradeQuotes]
    .map(q => ({ ...q, a2a: getA2A(q) }))
    .sort((a, b) => a.a2a - b.a2a);
  const rankMap = ranked.reduce((acc, q, i) => { acc[q.id] = i + 1; return acc; }, {});

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-10 max-w-full">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Link to={`/projects/${projectId}?tab=quotes`} className="flex items-center gap-1.5 text-sm text-concrete hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> {project?.name || "Project"}
        </Link>
        <span className="text-border">/</span>
        <span className="text-sm font-medium">Bid Leveling — {tradeName}</span>
      </div>

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-display text-xl">{tradeName} — Leveling Matrix</h1>
          <p className="text-xs text-concrete mt-0.5">{tradeQuotes.length} suppliers · {takeoffItems.length} line items</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSimpleMode(s => !s)}
            className="flex items-center gap-2 text-sm text-concrete hover:text-foreground transition-colors border border-border rounded-lg px-3 py-1.5"
          >
            {simpleMode ? <ToggleLeft className="w-5 h-5" /> : <ToggleRight className="w-5 h-5 text-primary" />}
            {simpleMode ? "Simple View" : "Full View"}
          </button>
        </div>
      </div>

      {tradeQuotes.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title={`No bids received yet for ${tradeName}`}
          description="Send the RFQ to suppliers or upload bids you received directly using the 'Upload Bid' button in the RFQs tab."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-ink text-paper border-b border-border">
                <th className="text-left px-4 py-3 font-display text-xs uppercase sticky left-0 bg-ink z-10 min-w-48">Item</th>
                <th className="text-right px-3 py-3 font-display text-xs uppercase text-paper/60 border-l border-paper/10">Qty</th>
                {tradeQuotes.map(q => (
                 <th key={q.id} className="text-right px-3 py-3 font-display text-xs uppercase border-l border-paper/10 min-w-32">
                   <div className="flex items-center justify-end gap-1.5">
                     {q.source === "external_upload" && (
                       <span className="text-[9px] bg-warn/20 text-warn border border-warn/30 rounded px-1 py-0.5 font-normal normal-case">📎 External</span>
                     )}
                     <span>{q.supplier_name}</span>
                   </div>
                   <div className="text-paper/50 text-[10px] font-normal mt-0.5">
                     {q.incoterm} · {q.country_of_origin || "—"}
                     {q.source === "external_upload" && q.incoterm === "LOCAL" && (
                       <span className="block text-warn/70">Landed cost N/A</span>
                     )}
                   </div>
                 </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {!simpleMode && takeoffItems.map((item, i) => (
                <tr key={item.id} className={`${i % 2 === 1 ? "bg-paper/30" : ""} hover:bg-muted/40 transition-colors`}>
                  <td className="px-4 py-2.5 sticky left-0 bg-inherit z-10 border-r border-border">
                    <p className="text-xs font-medium leading-snug">{item.spec_text}</p>
                    <p className="text-[10px] text-concrete mt-0.5">{item.uom}</p>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-xs text-concrete border-r border-border/50">
                    {item.quantity}
                  </td>
                  {tradeQuotes.map(q => {
                    const li = q.line_items?.find(l => l.description === item.spec_text);
                    const unitPrice = li?.unit_price;
                    const ext = unitPrice != null ? unitPrice * (item.quantity || 1) : null;
                    const flags = getFlags(item, q, unitPrice);
                    return <Cell key={q.id} value={ext != null ? fmt(ext) : "—"} flags={flags} />;
                  })}
                </tr>
              ))}

              {/* Subtotals */}
              <tr className="bg-paper border-t-2 border-border font-semibold">
                <td className="px-4 py-3 sticky left-0 bg-paper z-10 text-xs uppercase tracking-wider">Subtotal (FOB)</td>
                <td className="px-3 py-3 border-r border-border" />
                {tradeQuotes.map(q => (
                  <td key={q.id} className="px-3 py-3 text-right font-mono-num text-xs border-r border-border/50">
                    {fmt(q.total_fob)}
                  </td>
                ))}
              </tr>

              {/* Landed Cost */}
              <tr className="bg-signal/5 border-t border-border">
                <td className="px-4 py-3 sticky left-0 bg-signal/5 z-10 text-xs text-signal font-semibold uppercase tracking-wider">Fully Landed Cost</td>
                <td className="px-3 py-3 border-r border-border" />
                {tradeQuotes.map(q => {
                  const lc = costMap[q.id];
                  return (
                    <td key={q.id} className="px-3 py-3 text-right font-mono-num text-xs text-signal font-semibold border-r border-border/50">
                      {lc ? fmt(lc.total_to_customer) : "—"}
                    </td>
                  );
                })}
              </tr>

              {/* A2A Normalized */}
              <tr className="bg-primary/5 border-t-2 border-primary/30">
                <td className="px-4 py-3 sticky left-0 bg-primary/5 z-10">
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">A2A Normalized Total</p>
                  <p className="text-[10px] text-concrete mt-0.5">Apples-to-apples after filling gaps + freight norm</p>
                </td>
                <td className="px-3 py-3 border-r border-border" />
                {ranked.map(q => (
                  <td key={q.id} className="px-3 py-3 text-right font-mono-num border-r border-border/50">
                    <div className="text-sm font-bold text-primary">{fmt(q.a2a)}</div>
                    <div className={`text-[10px] mt-0.5 font-bold ${rankMap[q.id] === 1 ? "text-pass" : "text-concrete"}`}>
                      #{rankMap[q.id]} {rankMap[q.id] === 1 ? "✓ BEST" : ""}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Award row */}
              <tr className="border-t border-border bg-card">
                <td className="px-4 py-3 sticky left-0 bg-card z-10 text-xs uppercase tracking-wider text-concrete">Award</td>
                <td className="px-3 py-3 border-r border-border" />
                {tradeQuotes.map(q => (
                  <td key={q.id} className="px-3 py-3 text-center border-r border-border/50">
                    <Button
                      size="sm"
                      variant={rankMap[q.id] === 1 ? "default" : "outline"}
                      className={`text-[10px] h-7 px-2 gap-1 ${rankMap[q.id] === 1 ? "bg-pass hover:bg-pass/90 text-white" : ""}`}
                      onClick={() => setAwardingQuote(q)}
                    >
                      <Award className="w-3 h-3" />
                      {rankMap[q.id] === 1 ? "Award" : "Select"}
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Award modal */}
      {awardingQuote && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setAwardingQuote(null)}>
          <div className="bg-card rounded-xl p-6 max-w-md w-full border border-border shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-display text-lg mb-1">Award to {awardingQuote.supplier_name}?</h2>
            <p className="text-sm text-concrete mb-5">A2A normalized total: <span className="font-mono-num text-primary">{fmt(getA2A(awardingQuote))}</span></p>
            <div className="flex gap-2">
              <Button className="flex-1 bg-pass hover:bg-pass/90 gap-2" onClick={() => setAwardingQuote(null)}>
                <Award className="w-4 h-4" /> Confirm Award
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => setAwardingQuote(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}