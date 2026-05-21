import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("Message sent. We'll be in touch within 24 hours.");
      e.target.reset();
    }, 1000);
  };

  return (
    <div className="bg-background">
      <section className="pt-24 pb-16 bg-paper">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-display text-4xl md:text-5xl mb-6">Get In Touch</h1>
          <p className="text-lg text-concrete">Questions about pricing, capabilities, or partnerships.</p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h2 className="text-display text-xl mb-8">Contact Information</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-concrete">Email</div>
                  <div className="font-medium">info@lindensupply.com</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-concrete">Phone</div>
                  <div className="font-medium font-mono-num">(973) 555-0142</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-concrete">Office</div>
                  <div className="font-medium">Newark, NJ 07102</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input required placeholder="Your name" />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input placeholder="Company name" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input required type="email" placeholder="you@company.com" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea required rows={5} placeholder="Tell us about your project or question." />
            </div>
            <Button type="submit" disabled={sending} className="w-full bg-primary hover:bg-primary/90">
              {sending ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}