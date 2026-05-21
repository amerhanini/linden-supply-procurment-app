import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function NewSupplier() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", country: "", factory_address: "", primary_contact: "",
    contact_email: "", export_history_years: "",
    vetting_status: "pending",
  });
  const [certs, setCerts] = useState("");
  const [incoterms, setIncoterms] = useState("");

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleCreate = async () => {
    setSaving(true);
    await base44.entities.Manufacturer.create({
      ...form,
      export_history_years: form.export_history_years ? Number(form.export_history_years) : undefined,
      certifications: certs ? certs.split(",").map(s => s.trim()) : [],
      incoterms_supported: incoterms ? incoterms.split(",").map(s => s.trim()) : [],
    });
    toast.success("Manufacturer added");
    navigate("/admin/suppliers");
  };

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      <button onClick={() => navigate("/admin/suppliers")} className="flex items-center gap-2 text-sm text-concrete hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Suppliers
      </button>

      <h1 className="text-display text-2xl mb-8">Add Manufacturer</h1>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input value={form.name} onChange={e => update("name", e.target.value)} placeholder="Factory name" />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input value={form.country} onChange={e => update("country", e.target.value)} placeholder="e.g., Turkey, China" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Factory Address</Label>
            <Input value={form.factory_address} onChange={e => update("factory_address", e.target.value)} placeholder="Full factory address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Primary Contact</Label>
              <Input value={form.primary_contact} onChange={e => update("primary_contact", e.target.value)} placeholder="Contact name" />
            </div>
            <div className="space-y-2">
              <Label>Contact Email</Label>
              <Input value={form.contact_email} onChange={e => update("contact_email", e.target.value)} placeholder="email@factory.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Export History (years)</Label>
              <Input type="number" value={form.export_history_years} onChange={e => update("export_history_years", e.target.value)} className="font-mono-num" />
            </div>
            <div className="space-y-2">
              <Label>Vetting Status</Label>
              <Select value={form.vetting_status} onValueChange={v => update("vetting_status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="vetted">Vetted</SelectItem>
                  <SelectItem value="blacklisted">Blacklisted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Certifications (comma-separated)</Label>
            <Input value={certs} onChange={e => setCerts(e.target.value)} placeholder="e.g., ISO 9001, ASTM A36, UL Listed" />
          </div>
          <div className="space-y-2">
            <Label>Incoterms Supported (comma-separated)</Label>
            <Input value={incoterms} onChange={e => setIncoterms(e.target.value)} placeholder="e.g., FOB, EXW, DDP" />
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={handleCreate} disabled={saving || !form.name} className="bg-primary hover:bg-primary/90">
              {saving ? "Saving..." : "Add Manufacturer"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}