import React from "react";
import { Link } from "react-router-dom";
import Logo from "@/components/brand/Logo";

export default function PublicFooter() {
  return (
    <footer className="bg-steel text-paper/70 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <Logo className="text-paper" />
            <p className="mt-4 text-sm leading-relaxed text-paper/50">
              Direct-from-manufacturer procurement for construction. Port of Newark, NJ.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-display uppercase tracking-wider text-paper/40 mb-4">Platform</h4>
            <div className="space-y-2.5">
              <Link to="/how-it-works" className="block text-sm hover:text-paper transition-colors">How It Works</Link>
              <Link to="/trades" className="block text-sm hover:text-paper transition-colors">Trades</Link>
              <Link to="/dashboard" className="block text-sm hover:text-paper transition-colors">Dashboard</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-display uppercase tracking-wider text-paper/40 mb-4">Company</h4>
            <div className="space-y-2.5">
              <Link to="/about" className="block text-sm hover:text-paper transition-colors">About</Link>
              <Link to="/contact" className="block text-sm hover:text-paper transition-colors">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-display uppercase tracking-wider text-paper/40 mb-4">Legal</h4>
            <div className="space-y-2.5">
              <Link to="/legal/terms" className="block text-sm hover:text-paper transition-colors">Terms of Service</Link>
              <Link to="/legal/privacy" className="block text-sm hover:text-paper transition-colors">Privacy Policy</Link>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-paper/10 text-xs text-paper/30">
          &copy; {new Date().getFullYear()} Linden Supply Inc. All rights reserved. Newark, NJ.
        </div>
      </div>
    </footer>
  );
}