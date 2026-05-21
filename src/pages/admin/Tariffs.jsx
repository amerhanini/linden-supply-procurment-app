import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import EmptyState from "@/components/brand/EmptyState";
import { Shield, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";

export default function Tariffs() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newEntry, setNewEntry] = useState({ hts_code: "", description: "", mfn_rate: 0, sec122_applicable: false, sec232_applicable: false, sec301_applicable: false, adcvd_order: "", adcvd_rate: 0 });
  const queryClient = useQueryClient();

  const { data: tariffs = [], isLoading } = useQuery({
    queryKey: ["tariffs"],
    queryFn: () => base44.entities.TariffLookup.list("hts_code"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TariffLookup.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tariffs"] });
      setAddOpen(false);
      toast.success("Tariff entry added");
    },
  });

  const filtered = tariffs.filter(t =>
    t.hts_code?.includes(search) || t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display text-2xl">Tariff Lookup Table</h1>
          <p className="text-sm text-concrete mt-1">{tariffs.length} HTS entries</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 gap-2"><Plus className="w-4 h-4" /> Add Entry</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Tariff Entry</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>HTS Code</Label>
                <Input value={newEntry.hts_code} onChange={e => setNewEntry(f => ({ ...f, hts_code: e.target.value }))} className="font-mono-num" placeholder="e.g., 7308.90.95" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={newEntry.description} onChange={e => setNewEntry(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>MFN Rate (%)</Label>
                <Input type="number" value={newEntry.mfn_rate} onChange={e => setNewEntry(f => ({ ...f, mfn_rate: Number(e.target.value) }))} className="font-mono-num" />
              </div>
              <div className="flex items-center justify-between"><Label>Sec 122 Applicable</Label><Switch checked={newEntry.sec122_applicable} onCheckedChange={v => setNewEntry(f => ({ ...f, sec122_applicable: v }))} /></div>
              <div className="flex items-center justify-between"><Label>Sec 232 Applicable</Label><Switch checked={newEntry.sec232_applicable} onCheckedChange={v => setNewEntry(f => ({ ...f, sec232_applicable: v }))} /></div>
              <div className="flex items-center justify-between"><Label>Sec 301 Applicable</Label><Switch checked={newEntry.sec301_applicable} onCheckedChange={v => setNewEntry(f => ({ ...f, sec301_applicable: v }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>AD/CVD Order</Label><Input value={newEntry.adcvd_order} onChange={e => setNewEntry(f => ({ ...f, adcvd_order: e.target.value }))} /></div>
                <div className="space-y-2"><Label>AD/CVD Rate (%)</Label><Input type="number" value={newEntry.adcvd_rate} onChange={e => setNewEntry(f => ({ ...f, adcvd_rate: Number(e.target.value) }))} className="font-mono-num" /></div>
              </div>
              <Button onClick={() => createMutation.mutate(newEntry)} className="w-full bg-primary hover:bg-primary/90">Add Entry</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-concrete" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by HTS code or description..." className="pl-10" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Shield} title="No tariff entries" description="Add HTS codes to enable automatic tariff calculation on incoming quotes." />
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-paper">
                  <TableHead className="font-mono-num">HTS Code</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-center">MFN</TableHead>
                  <TableHead className="text-center">§122</TableHead>
                  <TableHead className="text-center">§232</TableHead>
                  <TableHead className="text-center">§301</TableHead>
                  <TableHead className="text-center">AD/CVD</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono-num font-medium">{t.hts_code}</TableCell>
                    <TableCell className="text-sm">{t.description}</TableCell>
                    <TableCell className="text-center font-mono-num">{t.mfn_rate}%</TableCell>
                    <TableCell className="text-center">{t.sec122_applicable ? "✓" : "—"}</TableCell>
                    <TableCell className="text-center">{t.sec232_applicable ? "✓" : "—"}</TableCell>
                    <TableCell className="text-center">{t.sec301_applicable ? "✓" : "—"}</TableCell>
                    <TableCell className="text-center font-mono-num">{t.adcvd_rate > 0 ? `${t.adcvd_rate}%` : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}