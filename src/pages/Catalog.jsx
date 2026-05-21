import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Search, Package, Globe, ShieldCheck, ExternalLink, ChevronRight } from "lucide-react";

const TRADE_TABS = [
  "All", "Architecture", "Structural", "Plumbing", "Electrical", "Mechanical",
  "Finishes", "Doors", "Glazing", "Roofing", "HVAC", "Lighting",
  "Insulation", "Cladding", "Steel", "Windows", "Kitchens", "Flooring"
];

const TIER_STYLES = {
  TIER_1: "bg-primary/10 text-primary border-primary/30",
  TIER_2: "bg-signal/10 text-signal border-signal/30",
  DO_NOT_IMPORT: "bg-fail/10 text-fail border-fail/30",
};

const PRIORITY_STYLES = {
  URGENT: "bg-fail/10 text-fail",
  HIGH: "bg-warn/10 text-warn",
  MEDIUM: "bg-muted text-concrete",
  LOW: "bg-muted text-concrete",
};

function TierBadge({ tier }) {
  if (!tier) return null;
  return (
    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${TIER_STYLES[tier] || "bg-muted text-concrete"}`}>
      {tier.replace("_", " ")}
    </span>
  );
}

function SavingsRange({ low, high }) {
  if (!low && !high) return null;
  return (
    <span className="text-[10px] bg-pass/10 text-pass border border-pass/20 px-1.5 py-0.5 rounded font-semibold">
      {low}–{high}% savings
    </span>
  );
}

function OfferingRow({ offering }) {
  const fob = offering.fob_price;
  return (
    <div className="border border-border rounded-lg p-3 text-sm">
      <div className="flex items-center justify-between mb-1">
        <span className="font-semibold">{offering.supplier_name}</span>
        {fob && <span className="font-mono-num text-primary font-bold">${fob.toLocaleString()} {offering.currency} {offering.incoterm}</span>}
      </div>
      <div className="flex gap-3 text-xs text-concrete flex-wrap">
        {offering.origin_country && <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{offering.origin_country}</span>}
        {offering.origin_port && <span>Port: {offering.origin_port}</span>}
        {offering.moq && <span>MOQ: {offering.moq}</span>}
        {offering.lead_time_days && <span>Lead: {offering.lead_time_days}d</span>}
      </div>
    </div>
  );
}

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [activeTrade, setActiveTrade] = useState("All");
  const [selectedSku, setSelectedSku] = useState(null);

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const isInternal = user?.role === "admin" || user?.role === "OWNER" || user?.role === "ADMIN" || user?.role === "INTERNAL";

  const { data: allSkus = [], isLoading } = useQuery({
    queryKey: ["skus", "catalog"],
    queryFn: () => base44.entities.SKU.list("-created_date", 200),
  });

  const { data: offerings = [] } = useQuery({
    queryKey: ["supplierOfferings", selectedSku?.id],
    queryFn: () => base44.entities.SupplierOffering.filter({ sku_id: selectedSku?.id, status: "ACTIVE" }),
    enabled: !!selectedSku?.id,
  });

  const skus = isInternal ? allSkus : allSkus.filter(s => s.published);

  const filtered = skus.filter(s => {
    const matchesTrade = activeTrade === "All" || s.trade === activeTrade;
    const q = search.toLowerCase();
    const matchesSearch = !search ||
      s.internal_code?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q) ||
      s.required_certs?.some(c => c.toLowerCase().includes(q));
    return matchesTrade && matchesSearch;
  });

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-display text-2xl md:text-3xl mb-1">Product Catalog</h1>
        <p className="text-sm text-concrete">
          Manufacturer-direct building materials. All vetted, certified, and landed-cost ready.
        </p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-concrete" />
        <Input
          placeholder="Search code, description, certifications…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 flex-wrap mb-6 overflow-x-auto pb-1">
        {TRADE_TABS.map(trade => (
          <button
            key={trade}
            onClick={() => setActiveTrade(trade)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border whitespace-nowrap ${
              activeTrade === trade
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-concrete border-border hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {trade}
          </button>
        ))}
      </div>

      <p className="text-xs text-concrete mb-4">
        {isLoading ? "Loading…" : `${filtered.length} product${filtered.length !== 1 ? "s" : ""}${!isInternal ? "" : " (showing all — including drafts)"}`}
      </p>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-concrete">
          <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No products found</p>
          <p className="text-sm mt-1">Try a different search or trade filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(sku => (
            <Card
              key={sku.id}
              className={`cursor-pointer hover:border-primary/30 hover:shadow-md transition-all ${!sku.published ? "border-dashed opacity-75" : ""}`}
              onClick={() => setSelectedSku(sku)}
            >
              <div className="h-40 bg-muted rounded-t-xl overflow-hidden relative">
                {sku.image_url ? (
                  <img src={sku.image_url} alt={sku.description} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-10 h-10 text-concrete/20" />
                  </div>
                )}
                {isInternal && !sku.published && (
                  <span className="absolute top-2 left-2 text-[10px] bg-muted/90 text-concrete border border-border px-2 py-0.5 rounded-full font-medium">DRAFT</span>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex items-center gap-1.5 flex-wrap mb-2">
                  <span className="text-[10px] font-mono-num font-semibold text-concrete border border-border px-1.5 py-0.5 rounded">{sku.internal_code}</span>
                  <TierBadge tier={sku.tier} />
                  {sku.priority === "URGENT" && <span className="text-[10px] bg-fail/10 text-fail px-1.5 py-0.5 rounded font-semibold">URGENT</span>}
                </div>
                <p className="text-sm font-semibold leading-snug mb-1 line-clamp-2">{sku.description}</p>
                <div className="flex items-center gap-2 mb-2">
                  {sku.trade && <Badge variant="outline" className="text-[10px] capitalize">{sku.trade}</Badge>}
                  {sku.unit && <span className="text-[10px] text-concrete">{sku.unit}</span>}
                </div>
                <SavingsRange low={sku.estimated_savings_pct_low} high={sku.estimated_savings_pct_high} />
                {sku.target_origin_country?.length > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-concrete mt-2">
                    <Globe className="w-3 h-3" />
                    {sku.target_origin_country.join(", ")}
                  </div>
                )}
                {sku.required_certs?.slice(0, 2).map(cert => (
                  <span key={cert} className="inline-block text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded mr-1 mt-1">{cert}</span>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Drawer */}
      <Sheet open={!!selectedSku} onOpenChange={() => setSelectedSku(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selectedSku && (
            <div className="space-y-5">
              <SheetHeader>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono-num text-sm font-bold text-concrete border border-border px-2 py-0.5 rounded">{selectedSku.internal_code}</span>
                  <TierBadge tier={selectedSku.tier} />
                  {!selectedSku.published && <span className="text-[10px] bg-muted text-concrete border border-border px-2 py-0.5 rounded-full">DRAFT</span>}
                </div>
                <SheetTitle className="text-lg leading-snug mt-1">{selectedSku.description}</SheetTitle>
              </SheetHeader>

              {selectedSku.image_url && (
                <div className="h-52 bg-muted rounded-xl overflow-hidden">
                  <img src={selectedSku.image_url} alt={selectedSku.description} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "Trade", value: selectedSku.trade },
                  { label: "Unit", value: selectedSku.unit },
                  { label: "Tier", value: selectedSku.tier?.replace("_", " ") },
                  { label: "Priority", value: selectedSku.priority },
                  { label: "Savings Range", value: selectedSku.estimated_savings_pct_low ? `${selectedSku.estimated_savings_pct_low}–${selectedSku.estimated_savings_pct_high}%` : null },
                  { label: "Origin Countries", value: selectedSku.target_origin_country?.join(", ") },
                ].filter(d => d.value).map(d => (
                  <div key={d.label}>
                    <p className="text-[10px] text-concrete uppercase tracking-wider mb-0.5">{d.label}</p>
                    <p className="font-medium">{d.value}</p>
                  </div>
                ))}
              </div>

              {selectedSku.required_certs?.length > 0 && (
                <div>
                  <p className="text-xs text-concrete uppercase tracking-wider mb-2 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Required Certifications
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedSku.required_certs.map(cert => (
                      <Badge key={cert} variant="outline" className="text-xs">{cert}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedSku.key_risks && (
                <div>
                  <p className="text-xs text-concrete uppercase tracking-wider mb-1">Key Risks</p>
                  <p className="text-sm text-concrete leading-relaxed">{selectedSku.key_risks}</p>
                </div>
              )}

              {selectedSku.spec_doc_url && (
                <a href={selectedSku.spec_doc_url} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 w-full">
                    <ExternalLink className="w-3.5 h-3.5" /> View Spec Document
                  </Button>
                </a>
              )}

              {/* Supplier Offerings */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-concrete mb-2">Active Supplier Offerings</p>
                {offerings.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-border rounded-lg">
                    <Package className="w-6 h-6 text-concrete/30 mx-auto mb-1" />
                    <p className="text-xs text-concrete">No active offerings yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {offerings.map(o => <OfferingRow key={o.id} offering={o} />)}
                  </div>
                )}
              </div>

              <Button className="w-full bg-primary hover:bg-primary/90 gap-2">
                <ChevronRight className="w-4 h-4" /> Request RFQ for this SKU
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}