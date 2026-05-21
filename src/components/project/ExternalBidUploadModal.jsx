import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Upload, FileText, Loader2, AlertTriangle, CheckCircle2, Edit2 } from "lucide-react";
import { toast } from "sonner";

const TRADES = ["doors", "windows", "flooring", "kitchens", "plumbing", "hvac", "electrical", "steel", "glazing", "roofing", "hardware", "tile", "millwork", "fixtures", "cladding"];

export default function ExternalBidUploadModal({ projectId, defaultTrade = "", onClose, onSaved }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState("form"); // form | parsing | review
  const [file, setFile] = useState(null);
  const [supplierName, setSupplierName] = useState("");
  const [supplierEmail, setSupplierEmail] = useState("");
  const [trade, setTrade] = useState(defaultTrade);
  const [bidDate, setBidDate] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [lineItems, setLineItems] = useState([]);
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");

  const uploadAndParse = useMutation({
    mutationFn: async () => {
      // 1. Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // 2. AI parse
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            line_items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  uom: { type: "string" },
                  unit_price: { type: "number" },
                  total_price: { type: "number" },
                  notes: { type: "string" },
                  confidence: { type: "number" }
                }
              }
            },
            total_amount: { type: "number" },
            currency: { type: "string" }
          }
        }
      });

      return { file_url, parsed: result.output };
    },
    onSuccess: ({ file_url, parsed }) => {
      setUploadedFileUrl(file_url);
      const items = (parsed?.line_items || []).map(li => ({
        ...li,
        needs_review: (li.confidence ?? 1) < 0.7,
        confidence: li.confidence ?? 1,
      }));
      setLineItems(items);
      setStep("review");
    },
    onError: () => toast.error("Failed to parse file. Please try again."),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const totalAmount = lineItems.reduce((s, li) => s + (li.total_price || li.unit_price * li.quantity || 0), 0);
      const bid = await base44.entities.ExternalBid.create({
        project_id: projectId,
        trade,
        supplier_name: supplierName,
        supplier_email: supplierEmail,
        file_url: uploadedFileUrl,
        file_name: file?.name || "",
        parse_status: "completed",
        parsed_line_items: lineItems,
        total_amount: totalAmount,
        incoterm: "LOCAL",
        bid_date: bidDate,
        valid_until: validUntil,
        included_in_leveling: true,
      });

      // Also create a Quote record so it appears in leveling
      await base44.entities.Quote.create({
        project_id: projectId,
        rfq_id: `ext_${bid.id}`,
        supplier_name: supplierName,
        trade,
        source: "external_upload",
        total_fob: totalAmount,
        incoterm: "FOB",
        line_items: lineItems.map(li => ({
          description: li.description,
          unit_price: li.unit_price,
          quantity: li.quantity,
          uom: li.uom,
        })),
        certifications_attached: [],
      });

      return bid;
    },
    onSuccess: () => {
      toast.success(`Extracted ${lineItems.length} line items saved to leveling sheet.`);
      queryClient.invalidateQueries(["quotes", projectId]);
      queryClient.invalidateQueries(["externalBids", projectId]);
      onSaved?.();
      onClose();
    },
    onError: () => toast.error("Failed to save bid. Please try again."),
  });

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  const updateItem = (idx, field, value) => {
    setLineItems(prev => prev.map((li, i) => i === idx ? { ...li, [field]: value } : li));
  };

  const canSubmitForm = supplierName && trade && file;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-display text-lg">Upload External Bid</h2>
            <p className="text-xs text-concrete mt-0.5">PDF, XLSX, or CSV — AI will extract line items</p>
          </div>
          <button onClick={onClose} className="text-concrete hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === "form" && (
            <div className="space-y-4">
              {/* File drop zone */}
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${file ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30 hover:bg-muted/30"}`}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
              >
                {file ? (
                  <div className="flex items-center justify-center gap-2 text-sm text-primary font-medium">
                    <FileText className="w-5 h-5" />
                    {file.name}
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-concrete mx-auto mb-2" />
                    <p className="text-sm text-concrete">Drag & drop or click to upload</p>
                    <p className="text-xs text-concrete/60 mt-1">PDF, XLSX, CSV</p>
                  </>
                )}
                <input ref={fileInputRef} type="file" accept=".pdf,.xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-concrete uppercase tracking-wider block mb-1.5">Supplier Name *</label>
                  <Input value={supplierName} onChange={e => setSupplierName(e.target.value)} placeholder="e.g. ABC Millwork Co." />
                </div>
                <div>
                  <label className="text-xs font-medium text-concrete uppercase tracking-wider block mb-1.5">Supplier Email</label>
                  <Input value={supplierEmail} onChange={e => setSupplierEmail(e.target.value)} placeholder="supplier@company.com" type="email" />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-concrete uppercase tracking-wider block mb-1.5">Trade *</label>
                <Select value={trade} onValueChange={setTrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select trade" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRADES.map(t => (
                      <SelectItem key={t} value={t} className="capitalize">{t.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-concrete uppercase tracking-wider block mb-1.5">Bid Date</label>
                  <Input type="date" value={bidDate} onChange={e => setBidDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium text-concrete uppercase tracking-wider block mb-1.5">Valid Until</label>
                  <Input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === "parsing" && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="font-semibold text-foreground mb-1">Extracting line items from your bid…</p>
              <p className="text-sm text-concrete">This takes about 10–20 seconds</p>
            </div>
          )}

          {step === "review" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium">{lineItems.length} items extracted — review before saving</p>
                <span className="text-xs text-concrete bg-warn/10 text-warn border border-warn/20 rounded-md px-2 py-1">
                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                  Yellow = low confidence
                </span>
              </div>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-muted border-b border-border">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">Description</th>
                      <th className="text-right px-3 py-2 font-medium">Qty</th>
                      <th className="text-right px-3 py-2 font-medium">UOM</th>
                      <th className="text-right px-3 py-2 font-medium">Unit $</th>
                      <th className="text-right px-3 py-2 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {lineItems.map((li, idx) => (
                      <tr key={idx} className={li.needs_review ? "bg-warn/5" : ""}>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            {li.needs_review && <AlertTriangle className="w-3 h-3 text-warn flex-shrink-0" />}
                            <Input
                              value={li.description || ""}
                              onChange={e => updateItem(idx, "description", e.target.value)}
                              className="h-6 text-xs border-0 bg-transparent p-0 focus:ring-0 focus:outline-none"
                            />
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            value={li.quantity ?? ""}
                            onChange={e => updateItem(idx, "quantity", parseFloat(e.target.value) || 0)}
                            className="h-6 text-xs text-right border-0 bg-transparent p-0 focus:ring-0 w-16 ml-auto"
                            type="number"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            value={li.uom || ""}
                            onChange={e => updateItem(idx, "uom", e.target.value)}
                            className="h-6 text-xs text-right border-0 bg-transparent p-0 focus:ring-0 w-12 ml-auto"
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num">
                          <Input
                            value={li.unit_price ?? ""}
                            onChange={e => updateItem(idx, "unit_price", parseFloat(e.target.value) || 0)}
                            className="h-6 text-xs text-right border-0 bg-transparent p-0 focus:ring-0 w-20 ml-auto font-mono-num"
                            type="number"
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num text-concrete">
                          ${((li.unit_price || 0) * (li.quantity || 0)).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-between gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          {step === "form" && (
            <Button
              className="bg-primary hover:bg-primary/90 gap-2"
              disabled={!canSubmitForm || uploadAndParse.isPending}
              onClick={() => { setStep("parsing"); uploadAndParse.mutate(); }}
            >
              {uploadAndParse.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Extract Line Items
            </Button>
          )}
          {step === "review" && (
            <Button
              className="bg-primary hover:bg-primary/90 gap-2"
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Save & Add to Leveling Sheet
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}