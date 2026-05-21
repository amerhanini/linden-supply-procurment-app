import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { Menu, X } from "lucide-react";

export default function PublicNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link to="/how-it-works" className="text-sm text-concrete hover:text-foreground transition-colors">How It Works</Link>
          <Link to="/trades" className="text-sm text-concrete hover:text-foreground transition-colors">Trades</Link>
          <Link to="/about" className="text-sm text-concrete hover:text-foreground transition-colors">About</Link>
          <Link to="/contact" className="text-sm text-concrete hover:text-foreground transition-colors">Contact</Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">Log In</Button>
          </Link>
          <Link to="/dashboard">
            <Button size="sm" className="bg-primary hover:bg-primary/90">Upload Plans</Button>
          </Link>
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-6 py-4 space-y-3">
          <Link to="/how-it-works" className="block text-sm py-2" onClick={() => setOpen(false)}>How It Works</Link>
          <Link to="/trades" className="block text-sm py-2" onClick={() => setOpen(false)}>Trades</Link>
          <Link to="/about" className="block text-sm py-2" onClick={() => setOpen(false)}>About</Link>
          <Link to="/contact" className="block text-sm py-2" onClick={() => setOpen(false)}>Contact</Link>
          <div className="pt-3 border-t border-border flex gap-3">
            <Link to="/dashboard" className="flex-1">
              <Button variant="outline" className="w-full" size="sm">Log In</Button>
            </Link>
            <Link to="/dashboard" className="flex-1">
              <Button className="w-full bg-primary hover:bg-primary/90" size="sm">Upload Plans</Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}