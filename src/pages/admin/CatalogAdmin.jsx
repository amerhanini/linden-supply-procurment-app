import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Globe, DollarSign, Package } from "lucide-react";
import { toast } from "sonner";

const TRADE_OPTIONS = ["Architecture","Structural","Plumbing","Electrical","Mechanical","Finishes","Doors","Glazing","Roofing","HVAC","Lighting","Insulation","Cladding","Steel","Windows","Kitchens","Flooring"];
const UNIT_OPTIONS = ["SF","EA","SET","TON","LF","CY","GAL","SYS","BF","BOX","PALLET"];
const TIER_OPTIONS = ["TIER_1","TIER_2","DO_NOT_IMPORT"];
const PRIORITY_OPTIONS = ["URGENT","HIGH","MEDIUM","LOW"];

const TIER_STYLES = { TIER_1: "bg-primary/10 text-primary", TIER_2: "bg-signal/10 text-signal", DO_NOT_IMPORT: "bg-fail/10 text-fail" };
const PRIORITY_STYLES = { URGENT: "bg-fail/10 text-fail", HIGH: "bg-warn/10 text-warn", MEDIUM: "bg-muted text-concrete", LOW: "bg-muted text-concrete" };

const emptySku = {
  internal_code: "", description: "", trade: "", unit: "", tier: "TIER_2", priority: "MEDIUM",
  estimated_savings_pct_low: "", estimated_savings_pct_high: "", target_origin_country: [],
  required_certs: [], key_risks: "", spec_doc_url: "", image_url: "", published: false,
};

export default function CatalogAdmin() {
  const qc = useQueryClient();
  const [editSku, setEditSku] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [filterTrade, setFilterTrade] = useState("All");
  const [selected, setSelected] = useState(new Set());

  const { data: skus = [], isLoading } = useQuery({
    queryKey: ["skus", "admin"],
    queryFn: () => base44.entities.SKU.list("-created_date", 300),
  });

  const { data: offerings = [] } = useQuery({
    queryKey: ["supplierOfferings", "all"],
    queryFn: () => base44.entities.SupplierOffering.list("-created_date", 300),
  });

  const saveSku = useMutation({
    mutationFn: (data) => {
      const payload = { ...data };
      if (typeof payload.target_origin_country === "string") {
        payload.target_origin_country = payload.target_origin_country.split(",").map(s => s.trim()).filter(Boolean);
      }
      if (typeof payload.required_certs === "string") {
        payload.required_certs = payload.required_certs.split(",").map(s => s.trim()).filter(Boolean);
      }
      return isNew
        ? base44.entities.SKU.create(payload)
        : base44.entities.SKU.update(payload.id, payload);
    },
    onSuccess: () => { qc.invalidateQueries(["skus"]); setEditSku(null); toast(isNew ? "SKU created" : "SKU updated"); },
    onError: () => toast.error("Save failed"),
  });

  const deleteSku = useMutation({
    mutationFn: (id) => base44.entities.SKU.delete(id),
    onSuccess: () => { qc.invalidateQueries(["skus"]); toast("SKU deleted"); },
  });

  const togglePublish = useMutation({
    mutationFn: ({ id, published }) => base44.entities.SKU.update(id, { published }),
    onSuccess: () => qc.invalidateQueries(["skus"]),
  });

  const bulkPublish = async (pub) => {
    await Promise.all([...selected].map(id => base44.entities.SKU.update(id, { published: pub })));
    qc.invalidateQueries(["skus"]);
    setSelected(new Set());
    toast(`${selected.size} SKUs ${pub ? "published" : "unpublished"}`);
  };

  const filtered = skus.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !search || s.internal_code?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q);
    const matchTrade = filterTrade === "All" || s.trade === filterTrade;
    return matchSearch && matchTrade;
  });

  const openNew = () => { setIsNew(true); setEditSku({ ...emptySku }); };
  const openEdit = (s) => { setIsNew(false); setEditSku({ ...s, target_origin_country: s.target_origin_country?.join(", ") || "", required_certs: s.required_certs?.join(", ") || "" }); };
  const toggleSelect = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const offeringCount = (skuId) => offerings.filter(o => o.sku_id === skuId).length;
  const activeOfferingCount = (skuId) => offerings.filter(o => o.sku_id === skuId && o.status === "ACTIVE").length;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-display text-2xl md:text-3xl">Catalog Management</h1>
          <p className="text-sm text-concrete mt-1">{skus.length} SKUs total · {skus.filter(s=>s.published).length} published</p>
        </div>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> New SKU
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Input placeholder="Search code or description…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterTrade} onValueChange={setFilterTrade}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Trades</SelectItem>
            {TRADE_OPTIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {selected.size > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => bulkPublish(true)}>Publish {selected.size}</Button>
            <Button size="sm" variant="outline" onClick={() => bulkPublish(false)}>Unpublish {selected.size}</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
          </div>
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-24"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="w-8 px-3 py-3"><input type="checkbox" onChange={e => e.target.checked ? setSelected(new Set(filtered.map(s=>s.id))) : setSelected(new Set())} /></th>
                <th className="text-left px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider">Code</th>
                <th className="text-left px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider">Description</th>
                <th className="text-left px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider hidden md:table-cell">Trade</th>
                <th className="text-left px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider hidden lg:table-cell">Tier</th>
                <th className="text-left px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider hidden lg:table-cell">Priority</th>
                <th className="text-center px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider hidden xl:table-cell">Offerings</th>
                <th className="text-center px-3 py-3 font-medium text-concrete text-xs uppercase tracking-wider">Published</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(sku => (
                <tr key={sku.id} className={`hover:bg-muted/30 transition-colors ${selected.has(sku.id) ? "bg-primary/5" : ""}`}>
                  <td className="px-3 py-3"><input type="checkbox" checked={selected.has(sku.id)} onChange={() => toggleSelect(sku.id)} /></td>
                  <td className="px-3 py-3"><span className="font-mono-num text-xs font-semibold">{sku.internal_code}</span></td>
                  <td className="px-3 py-3"><p className="font-medium text-sm truncate max-w-xs">{sku.description}</p></td>
                  <td className="px-3 py-3 hidden md:table-cell"><Badge variant="outline" className="text-xs capitalize">{sku.trade}</Badge></td>
                  <td className="px-3 py-3 hidden lg:table-cell"><span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${TIER_STYLES[sku.tier]}`}>{sku.tier?.replace("_"," ")}</span></td>
                  <td className="px-3 py-3 hidden lg:table-cell"><span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${PRIORITY_STYLES[sku.priority]}`}>{sku.priority}</span></td>
                  <td className="px-3 py-3 text-center hidden xl:table-cell">
                    <span className="text-xs text-concrete">{activeOfferingCount(sku.id)}/{offeringCount(sku.id)}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Switch checked={!!sku.published} onCheckedChange={val => togglePublish.mutate({ id: sku.id, published: val })} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(sku)}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => deleteSku.mutate(sku.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="text-center py-12 text-concrete text-sm">No SKUs match your filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit/Create Drawer */}
      <Sheet open={!!editSku} onOpenChange={() => setEditSku(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "New SKU" : `Edit ${editSku?.internal_code}`}</SheetTitle>
          </SheetHeader>
          {editSku && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label className="text-xs">Internal Code *</Label>
                  <Input value={editSku.internal_code} onChange={e => setEditSku(p => ({...p, internal_code: e.target.value}))} placeholder="e.g. CT-1" />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Description *</Label>
                  <Textarea rows={2} value={editSku.description} onChange={e => setEditSku(p => ({...p, description: e.target.value}))} />
                </div>
                <div>
                  <Label className="text-xs">Trade</Label>
                  <Select value={editSku.trade} onValueChange={v => setEditSku(p => ({...p, trade: v}))}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{TRADE_OPTIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Unit</Label>
                  <Select value={editSku.unit} onValueChange={v => setEditSku(p => ({...p, unit: v}))}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{UNIT_OPTIONS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Tier</Label>
                  <Select value={editSku.tier} onValueChange={v => setEditSku(p => ({...p, tier: v}))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{TIER_OPTIONS.map(t => <SelectItem key={t} value={t}>{t.replace("_"," ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Priority</Label>
                  <Select value={editSku.priority} onValueChange={v => setEditSku(p => ({...p, priority: v}))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{PRIORITY_OPTIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Savings Low %</Label>
                  <Input type="number" value={editSku.estimated_savings_pct_low} onChange={e => setEditSku(p => ({...p, estimated_savings_pct_low: e.target.value}))} />
                </div>
                <div>
                  <Label className="text-xs">Savings High %</Label>
                  <Input type="number" value={editSku.estimated_savings_pct_high} onChange={e => setEditSku(p => ({...p, estimated_savings_pct_high: e.target.value}))} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Target Origin Countries (comma-separated)</Label>
                  <Input value={editSku.target_origin_country} onChange={e => setEditSku(p => ({...p, target_origin_country: e.target.value}))} placeholder="China, Turkey" />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Required Certifications (comma-separated)</Label>
                  <Input value={editSku.required_certs} onChange={e => setEditSku(p => ({...p, required_certs: e.target.value}))} placeholder="ASTM A615, ISO 10545" />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Key Risks</Label>
                  <Textarea rows={2} value={editSku.key_risks || ""} onChange={e => setEditSku(p => ({...p, key_risks: e.target.value}))} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Image URL</Label>
                  <Input value={editSku.image_url || ""} onChange={e => setEditSku(p => ({...p, image_url: e.target.value}))} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Spec Doc URL</Label>
                  <Input value={editSku.spec_doc_url || ""} onChange={e => setEditSku(p => ({...p, spec_doc_url: e.target.value}))} />
                </div>
                <div className="col-span-2 flex items-center gap-3 pt-2">
                  <Switch checked={!!editSku.published} onCheckedChange={v => setEditSku(p => ({...p, published: v}))} />
                  <Label className="text-sm">Published (visible in catalog)</Label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setEditSku(null)}>Cancel</Button>
                <Button className="flex-1 bg-primary hover:bg-primary/90" disabled={saveSku.isPending || !editSku.internal_code || !editSku.description} onClick={() => saveSku.mutate(editSku)}>
                  {saveSku.isPending ? "Saving…" : "Save SKU"}
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}