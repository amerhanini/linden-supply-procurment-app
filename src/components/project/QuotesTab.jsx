import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import MonoValue from "@/components/brand/MonoValue";
import SavingsBadge from "@/components/brand/SavingsBadge";
import EmptyState from "@/components/brand/EmptyState";
import LandedCostBreakdown from "@/components/project/LandedCostBreakdown";
import { FileText, ChevronDown, ChevronUp, Factory, BarChart2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function QuotesTab({ projectId = "" }) {
  const [expandedId, setExpandedId] = useState(null);

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ["quotes", projectId],
    queryFn: () => base44.entities.Quote.filter({ project_id: projectId }),
  });

  const { data: landedCosts = [] } = useQuery({
    queryKey: ["landedCosts", projectId],
    queryFn: () => base44.entities.LandedCost.filter({ project_id: projectId }),
  });

  const costByQuote = landedCosts.reduce((acc, lc) => {
    acc[lc.quote_id] = lc;
    return acc;
  }, {});

  // Group by trade
  const byTrade = quotes.reduce((acc, q) => {
    const t = q.trade || "Other";
    if (!acc[t]) acc[t] = [];
    acc[t].push(q);
    return acc;
  }, {});

  if (isLoading) {
    return <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (quotes.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No quotes received"
        description="Send RFQs to the manufacturer network. Quotes will appear here with normalized pricing and landed-cost calculations."
      />
    );
  }

  return (
    <div className="space-y-8">
      {Object.entries(byTrade).map(([trade, tradeQuotes]) => (
        <div key={trade}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-display text-sm text-concrete capitalize">{trade.replace(/_/g, " ")}</h3>
            <Link
              to={`/projects/${projectId}/leveling/${trade}`}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors border border-primary/20 rounded-md px-2.5 py-1"
            >
              <BarChart2 className="w-3.5 h-3.5" /> Level Bids
            </Link>
          </div>
          <div className="space-y-2">
            {tradeQuotes.map(quote => {
              const landed = costByQuote[quote.id];
              const isExpanded = expandedId === quote.id;
              return (
                <Card key={quote.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <button
                      className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-muted/50 transition-colors"
                      onClick={() => setExpandedId(isExpanded ? null : quote.id)}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Factory className="w-5 h-5 text-concrete" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{quote.supplier_name}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-concrete">
                            <span>{quote.country_of_origin || "—"}</span>
                            <span className="font-mono-num">{quote.incoterm}</span>
                            {quote.valid_until && <span>Valid until {new Date(quote.valid_until).toLocaleDateString()}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-xs text-concrete">FOB</p>
                          <MonoValue className="text-sm font-semibold">{quote.total_fob || 0}</MonoValue>
                        </div>
                        {landed && (
                          <div className="text-right">
                            <p className="text-xs text-concrete">Landed</p>
                            <MonoValue className="text-sm font-semibold text-primary">{landed.total_to_customer || 0}</MonoValue>
                          </div>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-concrete" /> : <ChevronDown className="w-4 h-4 text-concrete" />}
                      </div>
                    </button>

                    {isExpanded && landed && (
                      <div className="px-5 pb-5 border-t border-border">
                        <LandedCostBreakdown cost={landed} />
                      </div>
                    )}

                    {isExpanded && !landed && (
                      <div className="px-5 pb-5 border-t border-border pt-4">
                        <p className="text-sm text-concrete">Landed cost not yet calculated for this quote.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}