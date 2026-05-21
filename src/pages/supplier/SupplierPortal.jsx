import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/brand/Logo";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Send, FileText, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function SupplierPortal() {
  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: rfqs = [], isLoading } = useQuery({
    queryKey: ["supplierRFQs"],
    queryFn: () => base44.entities.RFQ.filter({ status: "sent" }),
  });

  const [responding, setResponding] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ unit_price: "", lead_time_days: "", moq: "", incoterm: "FOB" });

  const handleSubmitQuote = async (rfq) => {
    await base44.entities.Quote.create({
      rfq_id: rfq.id,
      project_id: rfq.project_id,
      supplier_name: user?.company_name || user?.full_name || "Supplier",
      trade: rfq.trade,
      line_items: rfq.items?.map(item => ({
        description: item.spec_text,
        unit_price: Number(quoteForm.unit_price),
        quantity: item.quantity,
        uom: item.uom,
        moq: Number(quoteForm.moq),
        lead_time_days: Number(quoteForm.lead_time_days),
      })),
      total_fob: (rfq.items || []).reduce((sum, item) => sum + (item.quantity || 0) * Number(quoteForm.unit_price), 0),
      incoterm: quoteForm.incoterm,
      valid_until: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    });
    toast.success("Quote submitted successfully");
    setResponding(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-6 h-16 flex items-center justify-between">
        <Logo size="sm" />
        <div className="flex items-center gap-4">
          <span className="text-sm text-concrete">{user?.email}</span>
          <Button size="sm" variant="ghost" onClick={() => base44.auth.logout()} className="gap-1.5">
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 lg:p-10">
        <h1 className="text-display text-2xl mb-2">Supplier Portal</h1>
        <p className="text-sm text-concrete mb-8">View and respond to RFQs from Linden Supply customers.</p>

        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
        ) : rfqs.length === 0 ? (
          <EmptyState
            icon={Send}
            title="No active RFQs"
            description="You'll see RFQs here when Linden Supply invites you to quote. Check back later."
          />
        ) : (
          <div className="space-y-4">
            {rfqs.map(rfq => (
              <Card key={rfq.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CardTitle className="capitalize">{rfq.trade?.replace(/_/g, " ")}</CardTitle>
                      <StatusBadge status={rfq.status} />
                    </div>
                    {rfq.deadline && <span className="text-xs text-concrete">Due: {new Date(rfq.deadline).toLocaleDateString()}</span>}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {(rfq.items || []).map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-paper rounded-lg">
                        <span className="text-sm">{item.spec_text}</span>
                        <span className="font-mono-num text-sm font-medium">{item.quantity} {item.uom}</span>
                      </div>
                    ))}
                  </div>

                  {responding === rfq.id ? (
                    <div className="border-t border-border pt-4 space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Unit Price (USD)</Label>
                          <Input type="number" value={quoteForm.unit_price} onChange={e => setQuoteForm(f => ({ ...f, unit_price: e.target.value }))} className="font-mono-num" placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                          <Label>Lead Time (days)</Label>
                          <Input type="number" value={quoteForm.lead_time_days} onChange={e => setQuoteForm(f => ({ ...f, lead_time_days: e.target.value }))} className="font-mono-num" />
                        </div>
                        <div className="space-y-2">
                          <Label>MOQ</Label>
                          <Input type="number" value={quoteForm.moq} onChange={e => setQuoteForm(f => ({ ...f, moq: e.target.value }))} className="font-mono-num" />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button onClick={() => handleSubmitQuote(rfq)} className="bg-primary hover:bg-primary/90 gap-1.5">
                          <Send className="w-4 h-4" /> Submit Quote
                        </Button>
                        <Button variant="outline" onClick={() => setResponding(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button onClick={() => setResponding(rfq.id)} className="gap-1.5">
                      <FileText className="w-4 h-4" /> Respond to RFQ
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}