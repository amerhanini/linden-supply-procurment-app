import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function About() {
  return (
    <div className="bg-background">
      <section className="pt-24 pb-16 bg-paper">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-display text-4xl md:text-5xl mb-6">About Linden Supply</h1>
          <p className="text-lg text-concrete">
            Construction procurement is broken. We're fixing it with AI and direct manufacturer access.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 space-y-8 text-foreground/80 leading-relaxed">
          <p>
            Linden Supply was born from a simple observation: builders in the Tri-State area pay 30–60% more for construction materials than they should. The markup chain — manufacturer to trading company to distributor to dealer to jobsite — adds cost at every link without adding value.
          </p>
          <p>
            We built a platform that connects builders directly with vetted manufacturers worldwide. Our AI reads your architectural plans, extracts every item trade by trade, and distributes RFQs to our curated factory network. Every quote comes back with a full landed-cost breakdown — FOB price, ocean freight, every applicable tariff (Section 122, 232, 301, AD/CVD), customs brokerage, and drayage to Port Newark.
          </p>
          <p>
            No hidden markups. No surprise duties. One number, door to door.
          </p>
          <h2 className="text-display text-2xl pt-8">Our Base</h2>
          <p>
            Newark, New Jersey. One mile from the largest port complex on the East Coast. Every container we route comes through Port Newark — we know the carriers, the brokers, and the drayage operators personally.
          </p>
          <h2 className="text-display text-2xl pt-8">Our Standards</h2>
          <p>
            Every manufacturer in our network is vetted. Factory inspections. Certification verification (ASTM, UL, UPC, SGCC). Export history review. We don't list factories we wouldn't buy from ourselves.
          </p>
        </div>
      </section>

      <section className="py-16 bg-steel">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-display text-2xl text-paper mb-6">Ready to source differently?</h2>
          <Link to="/dashboard">
            <Button size="lg" className="bg-primary hover:bg-primary/90 gap-2 h-13 px-8">
              Start a Project <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}