import React from "react";
import MonoValue from "@/components/brand/MonoValue";

function CostLine({ label, value, rate, highlight = false }) {
  return (
    <div className={`flex items-center justify-between py-2 text-sm ${highlight ? "font-semibold" : ""}`}>
      <div className="flex items-center gap-2">
        <span className={highlight ? "text-foreground" : "text-concrete"}>{label}</span>
        {rate != null && (
          <span className="text-xs font-mono-num text-concrete">({rate}%)</span>
        )}
      </div>
      <MonoValue className={`font-medium ${highlight ? "text-primary" : ""}`}>{value}</MonoValue>
    </div>
  );
}

export default function LandedCostBreakdown({ cost }) {
  if (!cost) return null;

  const tariffLines = cost.tariff_breakdown || [];
  const hasTariffs = tariffLines.length > 0 || cost.sec122_pct > 0 || cost.sec232_pct > 0 || cost.sec301_pct > 0 || cost.adcvd_pct > 0;

  return (
    <div className="pt-4 space-y-1 divide-y divide-border">
      <CostLine label="FOB Total" value={cost.fob_total || 0} />
      <CostLine label="Ocean Freight" value={cost.freight_estimate || 0} />

      {/* Tariff breakdown - always expanded */}
      {hasTariffs && (
        <div className="py-2">
          <p className="text-xs font-display uppercase tracking-wider text-concrete mb-2">Tariff Breakdown</p>
          {tariffLines.length > 0 ? (
            tariffLines.map((line, i) => (
              <CostLine key={i} label={line.name} value={line.amount} rate={line.rate_pct} />
            ))
          ) : (
            <>
              {cost.sec122_pct > 0 && (
                <CostLine label="Section 122" value={(cost.fob_total || 0) * cost.sec122_pct / 100} rate={cost.sec122_pct} />
              )}
              {cost.sec232_pct > 0 && (
                <CostLine label="Section 232 (Steel/Aluminum)" value={(cost.fob_total || 0) * cost.sec232_pct / 100} rate={cost.sec232_pct} />
              )}
              {cost.sec301_pct > 0 && (
                <CostLine label="Section 301 (China)" value={(cost.fob_total || 0) * cost.sec301_pct / 100} rate={cost.sec301_pct} />
              )}
              {cost.adcvd_pct > 0 && (
                <CostLine label="AD/CVD" value={(cost.fob_total || 0) * cost.adcvd_pct / 100} rate={cost.adcvd_pct} />
              )}
            </>
          )}
        </div>
      )}

      <CostLine label="Customs Brokerage" value={cost.customs_fee || 250} />
      <CostLine label="Domestic Drayage" value={cost.drayage_to_destination ?? cost.drayage_to_newark ?? 850} />
      <CostLine label="Bond" value={(cost.fob_total || 0) * (cost.bond_pct || 0.5) / 100} rate={cost.bond_pct || 0.5} />
      <CostLine label="Linden Margin" value={0} rate={cost.linden_margin_pct || 12} />
      <div className="pt-2">
        <CostLine label="Total Landed Cost" value={cost.total_landed || 0} highlight />
        <CostLine label="Total to Customer" value={cost.total_to_customer || 0} highlight />
      </div>
    </div>
  );
}