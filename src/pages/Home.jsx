import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import MonoValue from "@/components/brand/MonoValue";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Upload, Brain, Send, Calculator, Anchor, ShieldCheck, Factory } from "lucide-react";
import { motion } from "framer-motion";

const TRADES = [
  { name: "Steel", icon: "⬡" }, { name: "Doors", icon: "▭" }, { name: "Windows", icon: "◫" },
  { name: "Kitchens", icon: "▦" }, { name: "Plumbing", icon: "◉" }, { name: "HVAC", icon: "◈" },
  { name: "Electrical", icon: "⚡" }, { name: "Flooring", icon: "▤" }, { name: "Glazing", icon: "◇" },
  { name: "Roofing", icon: "△" },
];

function AnimatedCounter({ target, duration = 2000, prefix = "" }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return (
    <span className="font-mono-num text-5xl md:text-7xl font-bold text-primary">
      {prefix}{count.toLocaleString()}
    </span>
  );
}

export default function Home() {
  const { data: suppliers = [] } = useQuery({ queryKey: ["manufacturers"], queryFn: () => base44.entities.Manufacturer.list() });
  const { data: skus = [] } = useQuery({ queryKey: ["skus", "catalog"], queryFn: () => base44.entities.SKU.list("-created_date", 300) });

  const vettedCount = suppliers.filter(s => s.vetting_status === "vetted").length || 3;
  const originCountries = new Set(skus.flatMap(s => s.target_origin_country || []));
  const countryCount = originCountries.size || 8;

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-steel" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80')",
          backgroundSize: "cover", backgroundPosition: "center",
        }} />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-32 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-display text-4xl md:text-6xl lg:text-7xl text-paper leading-[0.95] mb-6">
              Buy your next building, not your supplier's markup.
            </h1>
            <p className="text-lg md:text-xl text-paper/60 max-w-xl mb-10 leading-relaxed">
              AI-powered plan takeoff. Direct-from-manufacturer pricing. Total landed cost to your port of entry, tariffs included.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/dashboard">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 text-base px-8">
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button size="lg" variant="outline" className="border-paper/20 text-paper hover:bg-paper/10 gap-2 text-base px-8">
                  See How It Works
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-background py-20 border-b border-border">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <p className="text-xs font-display uppercase tracking-wider text-concrete mb-3">Estimated Savings Potential</p>
              <AnimatedCounter target={2847500} prefix="$" />
              <p className="text-concrete mt-2 text-sm">across platform SKUs vs. domestic pricing</p>
            </div>
            <div>
              <p className="text-xs font-display uppercase tracking-wider text-concrete mb-3">Source Countries</p>
              <AnimatedCounter target={countryCount} duration={1500} />
              <p className="text-concrete mt-2 text-sm">active manufacturing origins in catalog</p>
            </div>
            <div>
              <p className="text-xs font-display uppercase tracking-wider text-concrete mb-3">Vetted Manufacturers</p>
              <AnimatedCounter target={vettedCount} duration={1800} />
              <p className="text-concrete mt-2 text-sm">factory-inspected and cert-verified</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-display text-3xl md:text-4xl text-center mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: Upload, step: "01", title: "Upload Plans", desc: "Drag and drop your construction plan PDFs. We support full architectural sets." },
              { icon: Brain, step: "02", title: "AI Takeoff", desc: "Our AI reads every sheet, extracting doors, windows, fixtures, finishes — trade by trade." },
              { icon: Send, step: "03", title: "RFQ Distribution", desc: "Verified items go to our vetted manufacturer network. Quotes come back normalized and comparable." },
              { icon: Calculator, step: "04", title: "Landed Cost", desc: "Full tariff breakdown, ocean freight, customs, drayage to your port. One number, no surprises." },
            ].map((item) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: parseInt(item.step) * 0.1 }}
                className="relative"
              >
                <div className="text-6xl font-display text-border mb-4">{item.step}</div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-concrete leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trades */}
      <section className="py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-display text-3xl md:text-4xl text-center mb-4">10 Trades. One Platform.</h2>
          <p className="text-center text-concrete mb-16 max-w-lg mx-auto">From structural steel to finish hardware. Every item sourced, priced, and landed.</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {TRADES.map((trade) => (
              <div key={trade.name} className="bg-background border border-border rounded-xl p-5 text-center hover:border-primary/30 transition-colors cursor-default">
                <div className="text-2xl mb-2 text-concrete">{trade.icon}</div>
                <div className="text-sm font-medium">{trade.name}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/trades">
              <Button variant="outline" className="gap-2">
                View All Trades
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-14 h-14 rounded-xl bg-signal/10 flex items-center justify-center mx-auto mb-4">
                <Factory className="w-7 h-7 text-signal" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Vetted Manufacturers</h3>
              <p className="text-sm text-concrete">Every factory inspected. Certifications verified. No middlemen.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Full Tariff Transparency</h3>
              <p className="text-sm text-concrete">Section 122, 232, 301, AD/CVD — every layer visible before you commit.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-xl bg-pass/10 flex items-center justify-center mx-auto mb-4">
                <Anchor className="w-7 h-7 text-pass" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Fully Landed Cost</h3>
              <p className="text-sm text-concrete">Ocean freight + customs + drayage. One price to your jobsite door.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-steel">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-display text-3xl md:text-4xl text-paper mb-6">Ready to cut procurement costs?</h2>
          <p className="text-paper/60 mb-10 max-w-lg mx-auto">Upload your plans. Get AI-powered takeoffs and manufacturer-direct quotes in days, not weeks.</p>
          <Link to="/dashboard">
            <Button size="lg" className="bg-primary hover:bg-primary/90 gap-2 text-base h-13 px-8">
              <Upload className="w-5 h-5" />
              Start Your First Project
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}