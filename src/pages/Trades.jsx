import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

const tradeIcons = {
  steel: "⬡", framing: "▧", concrete: "▨", doors: "▭", windows: "◫",
  kitchens: "▦", plumbing: "◉", electrical: "⚡", hvac: "◈", finishes: "◆",
  flooring: "▤", glazing: "◇", fire_safety: "🛡", insulation: "▥",
  roofing: "△", drywall: "▢", exterior_cladding: "▣", hardware: "⚙",
  fixtures: "◎", appliances: "▩",
};

export default function Trades() {
  const { data: trades = [] } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list(),
  });

  const displayTrades = trades.length > 0 ? trades : Object.keys(tradeIcons).map(slug => ({
    slug, name: slug.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
  }));

  return (
    <div className="bg-background">
      <section className="pt-24 pb-16 bg-paper">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-display text-4xl md:text-5xl mb-6">20 Trades. One Network.</h1>
          <p className="text-lg text-concrete max-w-2xl mx-auto">
            From structural steel to finish hardware. Every trade sourced from vetted manufacturers with full tariff transparency.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayTrades.map((trade) => (
              <div key={trade.slug} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 hover:shadow-sm transition-all cursor-default group">
                <div className="text-3xl mb-3">{tradeIcons[trade.slug] || "◆"}</div>
                <h3 className="font-semibold mb-1">{trade.name}</h3>
                <p className="text-xs text-concrete">{trade.description || "Direct from manufacturer"}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-paper">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-display text-2xl mb-4">Don't see your trade?</h2>
          <p className="text-concrete mb-8">We're expanding our network. Tell us what you need.</p>
          <Link to="/contact">
            <Button variant="outline" className="gap-2">Contact Us <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </div>
      </section>
    </div>
  );
}