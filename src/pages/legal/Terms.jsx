import React from "react";

export default function Terms() {
  return (
    <div className="bg-background pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-display text-3xl mb-8">Terms of Service</h1>
        <div className="prose prose-sm max-w-none text-foreground/80 space-y-6">
          <p className="text-concrete text-sm">Last updated: May 2026</p>
          <h2 className="text-display text-lg">1. Acceptance</h2>
          <p>By accessing Linden Supply ("the Platform"), you agree to these Terms of Service. If you do not agree, do not use the Platform.</p>
          <h2 className="text-display text-lg">2. Services</h2>
          <p>Linden Supply provides AI-assisted construction plan takeoff, RFQ distribution to a manufacturer network, and landed-cost calculation including US import tariffs, freight, customs, and drayage.</p>
          <h2 className="text-display text-lg">3. Accounts</h2>
          <p>You must provide accurate information when creating an account. You are responsible for maintaining the security of your credentials. Purchase orders exceeding $25,000 require KYC verification (EIN, license number).</p>
          <h2 className="text-display text-lg">4. Pricing & Payments</h2>
          <p>All prices are in USD unless otherwise noted. Landed cost estimates are based on current tariff schedules and may change. Final pricing is confirmed at time of PO execution.</p>
          <h2 className="text-display text-lg">5. Limitation of Liability</h2>
          <p>Linden Supply provides tariff and cost estimates in good faith but does not guarantee accuracy of tariff classifications or customs determinations. Users should consult a licensed customs broker for final import planning.</p>
        </div>
      </div>
    </div>
  );
}