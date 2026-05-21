import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ConfidenceBadge from "@/components/brand/ConfidenceBadge";
import StatusBadge from "@/components/brand/StatusBadge";
import { CheckCircle2, XCircle, Save, ArrowLeft, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

const TRADES = ["doors", "windows", "steel", "flooring", "plumbing", "hvac", "electrical", "kitchens", "framing", "roofing", "concrete", "finishes"];
const UOMS = ["EA", "SF", "LF", "SY", "CY", "TON", "LB", "GAL", "LS", "SET", "PR"];
const CATEGORIES = ["structural", "envelope", "interior", "mep", "finishes", "specialty", "site-work", "equipment"];

// Mock PDF viewer — renders a placeholder with a bounding-box overlay
// In production, swap this with an actual PDF.js render using item.source_sheet URL
function PlanViewer({ item, zoom, setZoom }) {
  const canvasRef = useRef(null);

  // Simulate a bounding box highlight (normalized coords 0–1)
  const bbox = item?.bbox || { x: 0.22, y: 0.34, w: 0.42, h: 0.08 };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-card flex-shrink-0">
        <span className="text-xs font-mono-num text-concrete flex-1 truncate">
          {item?.source_sheet ? `Sheet: ${item.source_sheet}` : "No source sheet"}
        </span>
        <button
          onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
          className="p-1.5 rounded hover:bg-muted text-concrete hover:text-foreground transition-colors"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono-num text-concrete w-10 text-center">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => setZoom(z => Math.min(3, z + 0.25))}
          className="p-1.5 rounded hover:bg-muted text-concrete hover:text-foreground transition-colors"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      {/* Plan area */}
      <div className="flex-1 overflow-auto bg-[#1a1a2e] relative">
        <div
          className="relative mx-auto"
          style={{ width: `${850 * zoom}px`, height: `${1100 * zoom}px`, marginTop: `${20 * zoom}px`, marginBottom: `${20 * zoom}px` }}
        >
          {/* Simulated blueprint background */}
          <div
            className="absolute inset-0 rounded"
            style={{
              background: "linear-gradient(135deg, #0d1b2a 0%, #1b2a3b 100%)",
              backgroundImage: `
                linear-gradient(rgba(100,160,255,0.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(100,160,255,0.04) 1px, transparent 1px)
              `,
              backgroundSize: `${32 * zoom}px ${32 * zoom}px`,
            }}
          />

          {/* Fake plan lines to simulate a floor plan */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 850 1100" preserveAspectRatio="none">
            {/* Outer walls */}
            <rect x="80" y="80" width="690" height="940" fill="none" stroke="rgba(148,182,255,0.35)" strokeWidth="3" />
            {/* Interior walls */}
            <line x1="80" y1="380" x2="770" y2="380" stroke="rgba(148,182,255,0.2)" strokeWidth="2" />
            <line x1="80" y1="640" x2="770" y2="640" stroke="rgba(148,182,255,0.2)" strokeWidth="2" />
            <line x1="340" y1="80" x2="340" y2="1020" stroke="rgba(148,182,255,0.2)" strokeWidth="2" />
            <line x1="560" y1="380" x2="560" y2="1020" stroke="rgba(148,182,255,0.2)" strokeWidth="2" />
            {/* Door symbols */}
            <line x1="200" y1="380" x2="260" y2="380" stroke="rgba(148,182,255,0.5)" strokeWidth="2.5" />
            <path d="M 200 380 Q 230 350 260 380" fill="none" stroke="rgba(148,182,255,0.3)" strokeWidth="1.5" />
            <line x1="420" y1="640" x2="480" y2="640" stroke="rgba(148,182,255,0.5)" strokeWidth="2.5" />
            <path d="M 420 640 Q 450 610 480 640" fill="none" stroke="rgba(148,182,255,0.3)" strokeWidth="1.5" />
            {/* Dimension lines */}
            <line x1="80" y1="50" x2="770" y2="50" stroke="rgba(148,182,255,0.15)" strokeWidth="1" strokeDasharray="4 4" />
            <text x="425" y="42" fill="rgba(148,182,255,0.3)" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace">69'-0"</text>
            {/* Labels */}
            <text x="200" y="230" fill="rgba(148,182,255,0.2)" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, monospace">UNIT 1A</text>
            <text x="560" y="230" fill="rgba(148,182,255,0.2)" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, monospace">UNIT 1B</text>
            <text x="200" y="520" fill="rgba(148,182,255,0.2)" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, monospace">CORRIDOR</text>
          </svg>

          {/* AI bounding box highlight */}
          <div
            className="absolute border-2 border-yellow-400 bg-yellow-400/10 rounded transition-all duration-300"
            style={{
              left: `${bbox.x * 100}%`,
              top: `${bbox.y * 100}%`,
              width: `${bbox.w * 100}%`,
              height: `${bbox.h * 100}%`,
            }}
          >
            <div className="absolute -top-5 left-0 bg-yellow-400 text-[#1a1a2e] text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-t whitespace-nowrap">
              AI EXTRACTED
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TakeoffReview() {
  const { item_id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [zoom, setZoom] = useState(1);
  const [form, setForm] = useState(null);

  const { data: allItems = [], isLoading } = useQuery({
    queryKey: ["takeoffQueue"],
    queryFn: async () => {
      const all = await base44.entities.TakeoffItem.filter({ status: "ai_draft" }, "created_date");
      return all.filter(i => (i.confidence_score || 0) < 0.92);
    },
  });

  const currentIndex = allItems.findIndex(i => i.id === item_id);
  const currentItem = allItems[currentIndex] ?? null;

  // Sync form when item changes
  useEffect(() => {
    if (currentItem) {
      setForm({
        spec_text: currentItem.spec_text || "",
        quantity: currentItem.quantity ?? "",
        uom: currentItem.uom || "",
        trade: currentItem.trade || "",
        category: currentItem.category || "",
      });
    }
  }, [item_id, currentItem?.id]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TakeoffItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["takeoffQueue"] }),
  });

  const navigateTo = useCallback((idx) => {
    if (idx >= 0 && idx < allItems.length) {
      navigate(`/admin/takeoff/${allItems[idx].id}`);
    }
  }, [allItems, navigate]);

  const handleApprove = useCallback(() => {
    if (!currentItem) return;
    updateMutation.mutate({ id: currentItem.id, data: { ...form, quantity: Number(form.quantity), status: "human_verified" } });
    if (currentIndex + 1 < allItems.length) navigateTo(currentIndex + 1);
    else navigate("/admin/takeoff-queue");
  }, [currentItem, form, currentIndex, allItems, navigateTo, navigate]);

  const handleReject = useCallback(() => {
    if (!currentItem) return;
    updateMutation.mutate({ id: currentItem.id, data: { status: "rejected" } });
    if (currentIndex + 1 < allItems.length) navigateTo(currentIndex + 1);
    else navigate("/admin/takeoff-queue");
  }, [currentItem, currentIndex, allItems, navigateTo, navigate]);

  const handleSaveDraft = useCallback(() => {
    if (!currentItem) return;
    updateMutation.mutate({ id: currentItem.id, data: { ...form, quantity: Number(form.quantity) } });
  }, [currentItem, form]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
      if (e.key === "j" || e.key === "J") navigateTo(currentIndex + 1);
      if (e.key === "k" || e.key === "K") navigateTo(currentIndex - 1);
      if (e.key === "a" || e.key === "A") handleApprove();
      if (e.key === "r" || e.key === "R") handleReject();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigateTo, handleApprove, handleReject, currentIndex]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;
  }

  if (!currentItem || !form) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <p className="text-concrete">Item not found in queue.</p>
        <Button variant="outline" onClick={() => navigate("/admin/takeoff-queue")}>Back to Queue</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Top bar */}
      <div className="flex-shrink-0 border-b border-border bg-card px-4 h-12 flex items-center gap-4">
        <button
          onClick={() => navigate("/admin/takeoff-queue")}
          className="flex items-center gap-1.5 text-concrete hover:text-foreground text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Queue
        </button>

        <div className="w-px h-4 bg-border" />

        <span className="text-xs font-mono-num text-concrete">
          Item {currentIndex + 1} of {allItems.length}
        </span>

        {/* Progress bar */}
        <div className="flex-1 max-w-48 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / allItems.length) * 100}%` }}
          />
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={() => navigateTo(currentIndex - 1)}
            disabled={currentIndex === 0}
            className="p-1.5 rounded hover:bg-muted text-concrete hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Previous (K)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigateTo(currentIndex + 1)}
            disabled={currentIndex >= allItems.length - 1}
            className="p-1.5 rounded hover:bg-muted text-concrete hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Next (J)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 text-[10px] text-concrete font-mono border border-border/50 rounded px-2 py-1 ml-1 hidden lg:flex">
          <span className="opacity-60">J/K nav · A approve · R reject</span>
        </div>
      </div>

      {/* Split view */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Plan viewer */}
        <div className="flex-1 border-r border-border overflow-hidden">
          <PlanViewer item={currentItem} zoom={zoom} setZoom={setZoom} />
        </div>

        {/* Right: Edit form */}
        <div className="w-[400px] flex-shrink-0 flex flex-col overflow-hidden bg-card">
          {/* Item header */}
          <div className="px-5 py-4 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge status={currentItem.status} />
              <ConfidenceBadge score={currentItem.confidence_score} />
            </div>
            <p className="text-xs text-concrete font-mono-num mt-1">
              ID: {currentItem.id?.slice(-8)}
            </p>
          </div>

          {/* Form */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* Spec text */}
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-concrete">Specification</Label>
              <Textarea
                value={form.spec_text}
                onChange={e => setForm(f => ({ ...f, spec_text: e.target.value }))}
                rows={3}
                className="text-sm resize-none"
                placeholder="Specification text from plans…"
              />
            </div>

            {/* Quantity + UOM */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-concrete">Quantity</Label>
                <div className="flex items-center">
                  <button
                    onClick={() => setForm(f => ({ ...f, quantity: Math.max(0, Number(f.quantity) - 1) }))}
                    className="h-9 w-8 border border-r-0 border-input rounded-l-md flex items-center justify-center hover:bg-muted text-concrete text-lg leading-none transition-colors"
                  >−</button>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                    className="rounded-none text-center font-mono-num z-10"
                  />
                  <button
                    onClick={() => setForm(f => ({ ...f, quantity: Number(f.quantity) + 1 }))}
                    className="h-9 w-8 border border-l-0 border-input rounded-r-md flex items-center justify-center hover:bg-muted text-concrete text-lg leading-none transition-colors"
                  >+</button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-concrete">UOM</Label>
                <Select value={form.uom} onValueChange={v => setForm(f => ({ ...f, uom: v }))}>
                  <SelectTrigger className="text-sm"><SelectValue placeholder="UOM" /></SelectTrigger>
                  <SelectContent>
                    {UOMS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Trade */}
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-concrete">Trade</Label>
              <Select value={form.trade} onValueChange={v => setForm(f => ({ ...f, trade: v }))}>
                <SelectTrigger className="text-sm"><SelectValue placeholder="Select trade" /></SelectTrigger>
                <SelectContent>
                  {TRADES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-concrete">Category</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                <SelectTrigger className="text-sm"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Read-only fields */}
            <div className="space-y-3 pt-1 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-xs text-concrete uppercase tracking-wider">Confidence</span>
                <ConfidenceBadge score={currentItem.confidence_score} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-concrete uppercase tracking-wider">Source Sheet</span>
                <span className="text-xs font-mono-num text-foreground">{currentItem.source_sheet || "—"}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex-shrink-0 border-t border-border p-4 space-y-2">
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-pass/10 text-pass hover:bg-pass/20 border border-pass/20 gap-1.5 font-medium"
                variant="ghost"
                onClick={handleApprove}
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve
                <span className="text-[10px] opacity-60 font-mono ml-auto border border-pass/30 px-1 rounded">A</span>
              </Button>
              <Button
                className="flex-1 text-fail hover:bg-fail/10 border border-fail/20 gap-1.5 font-medium"
                variant="ghost"
                onClick={handleReject}
              >
                <XCircle className="w-4 h-4" />
                Reject
                <span className="text-[10px] opacity-60 font-mono ml-auto border border-fail/30 px-1 rounded">R</span>
              </Button>
            </div>
            <Button
              className="w-full gap-1.5"
              variant="outline"
              onClick={handleSaveDraft}
            >
              <Save className="w-4 h-4" /> Save Draft
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}