import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function NewProject() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", address: "", project_type: "multifamily",
    gross_sf: "", story_count: "", target_completion: "",
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleCreate = async () => {
    setSaving(true);
    const project = await base44.entities.Project.create({
      ...form,
      gross_sf: form.gross_sf ? Number(form.gross_sf) : undefined,
      story_count: form.story_count ? Number(form.story_count) : undefined,
      status: "active",
    });
    navigate(`/projects/${project.id}`);
  };

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-sm text-concrete hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <h1 className="text-display text-2xl mb-8">New Project</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-display uppercase tracking-wider text-concrete">
            Step {step} of 2 — {step === 1 ? "Project Details" : "Building Info"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label>Project Name</Label>
                <Input value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g., 77 University Ave — Phase 1" />
              </div>
              <div className="space-y-2">
                <Label>Project Address</Label>
                <Input value={form.address} onChange={e => update("address", e.target.value)} placeholder="Full street address" />
              </div>
              <div className="space-y-2">
                <Label>Project Type</Label>
                <Select value={form.project_type} onValueChange={v => update("project_type", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multifamily">Multifamily</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="sf">Single Family</SelectItem>
                    <SelectItem value="mixed">Mixed Use</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setStep(2)} disabled={!form.name} className="gap-2">
                  Next <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Gross SF</Label>
                  <Input type="number" value={form.gross_sf} onChange={e => update("gross_sf", e.target.value)} placeholder="e.g., 85000" className="font-mono-num" />
                </div>
                <div className="space-y-2">
                  <Label>Stories</Label>
                  <Input type="number" value={form.story_count} onChange={e => update("story_count", e.target.value)} placeholder="e.g., 6" className="font-mono-num" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Target Completion</Label>
                <Input type="date" value={form.target_completion} onChange={e => update("target_completion", e.target.value)} />
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)} className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                <Button onClick={handleCreate} disabled={saving} className="bg-primary hover:bg-primary/90 gap-2">
                  {saving ? "Creating..." : "Create Project"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}