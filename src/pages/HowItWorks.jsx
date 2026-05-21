import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Upload, Brain, Send, Calculator, ArrowRight, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: Upload,
    num: "01",
    title: "Upload Your Plans",
    desc: "Drag and drop your architectural plan set PDF. Full sheet sets, any page count. We support US Letter and Arch sizes.",
    details: ["PDF plan sets up to 500 pages", "Automatic sheet detection and indexing", "Version tracking across revisions"],
  },
  {
    icon: Brain,
    num: "02",
    title: "AI-Powered Takeoff",
    desc: "Our vision AI reads every sheet — extracting door schedules, window schedules, finish schedules, fixture counts, and quantities. Trade by trade.",
    details: ["AI confidence scoring on every item", "Human verification for items below 92%", "Editable before RFQ generation"],
  },
  {
    icon: Send,
    num: "03",
    title: "RFQ to Manufacturer Network",
    desc: "Verified takeoff items are bundled into RFQs by trade and distributed to our vetted direct-from-manufacturer network. You can also add your own suppliers.",
    details: ["Vetted factories in Turkey, China, Vietnam", "Normalized quote format for easy comparison", "7-day default deadline, customizable"],
  },
  {
    icon: Calculator,
    num: "04",
    title: "Total Landed Cost",
    desc: "Every quote comes with a full tariff and logistics breakdown: FOB price, ocean freight, Section 122/232/301, AD/CVD, customs brokerage, and drayage to Port Newark.",
    details: ["Stacked tariff resolution by HTS code", "Default port: Newark, NJ (USNYC/USNWR)", "Side-by-side vs. local baseline pricing"],
  },
];

export default function HowItWorks() {
  return (
    <div className="bg-background">
      <section className="pt-24 pb-16 bg-paper">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-display text-4xl md:text-5xl mb-6">Plans to Procurement in 4 Steps</h1>
          <p className="text-lg text-concrete max-w-2xl mx-auto">
            From blueprint to landed cost — no spreadsheets, no phone tag, no hidden markups.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 space-y-24">
          {steps.map((step, i) => (
            <div key={step.num} className={`flex flex-col md:flex-row gap-10 items-start ${i % 2 === 1 ? "md:flex-row-reverse" : ""}`}>
              <div className="flex-shrink-0 w-full md:w-80">
                <div className="bg-paper border border-border rounded-2xl p-8 aspect-[4/3] flex flex-col items-center justify-center">
                  <div className="text-6xl font-display text-border/60 mb-2">{step.num}</div>
                  <step.icon className="w-12 h-12 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-display text-2xl mb-4">{step.title}</h2>
                <p className="text-concrete leading-relaxed mb-6">{step.desc}</p>
                <ul className="space-y-2.5">
                  {step.details.map((d, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-pass mt-0.5 flex-shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-steel">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-display text-3xl text-paper mb-6">See it in action</h2>
          <p className="text-paper/60 mb-8">Upload your first plan set and get AI takeoffs in minutes.</p>
          <Link to="/dashboard">
            <Button size="lg" className="bg-primary hover:bg-primary/90 gap-2 h-13 px-8">
              Upload Plans <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}