import React from "react";

export default function Privacy() {
  return (
    <div className="bg-background pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-display text-3xl mb-8">Privacy Policy</h1>
        <div className="prose prose-sm max-w-none text-foreground/80 space-y-6">
          <p className="text-concrete text-sm">Last updated: May 2026</p>
          <h2 className="text-display text-lg">1. Information We Collect</h2>
          <p>We collect information you provide directly: name, email, phone number, company details, and construction plan documents. We also collect usage data through standard web analytics.</p>
          <h2 className="text-display text-lg">2. How We Use Information</h2>
          <p>Your information is used to provide construction procurement services, generate takeoffs, distribute RFQs, and calculate landed costs. Plan documents are processed by AI and human estimators.</p>
          <h2 className="text-display text-lg">3. Data Sharing</h2>
          <p>We share relevant project specifications with manufacturers in our network solely for the purpose of generating quotes. We do not sell personal information to third parties.</p>
          <h2 className="text-display text-lg">4. Data Security</h2>
          <p>We implement industry-standard security measures. Plan documents are stored with encryption at rest and access is limited to authorized personnel.</p>
          <h2 className="text-display text-lg">5. Contact</h2>
          <p>For privacy inquiries, contact privacy@lindensupply.com.</p>
        </div>
      </div>
    </div>
  );
}