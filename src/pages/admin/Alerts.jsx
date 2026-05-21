import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { AlertTriangle, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Alerts() {
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", severity: "warning", category: "general", start_date: "", end_date: "" });
  const queryClient = useQueryClient();

  const { data: alerts = [] } = useQuery({
    queryKey: ["allAlerts"],
    queryFn: () => base44.entities.RiskAlert.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.RiskAlert.create({ ...data, active: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allAlerts"] });
      queryClient.invalidateQueries({ queryKey: ["riskAlerts"] });
      setAddOpen(false);
      toast.success("Alert created");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }) => base44.entities.RiskAlert.update(id, { active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allAlerts"] });
      queryClient.invalidateQueries({ queryKey: ["riskAlerts"] });
    },
  });

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display text-2xl">Risk Alerts</h1>
          <p className="text-sm text-concrete mt-1">Manage holiday windows, tariff deadlines, and port status alerts</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 gap-2"><Plus className="w-4 h-4" /> New Alert</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Alert</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Severity</Label>
                  <Select value={form.severity} onValueChange={v => setForm(f => ({ ...f, severity: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="holiday">Holiday Window</SelectItem>
                      <SelectItem value="tariff">Tariff</SelectItem>
                      <SelectItem value="port">Port Status</SelectItem>
                      <SelectItem value="compliance">Compliance</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Start Date</Label><Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} /></div>
                <div className="space-y-2"><Label>End Date</Label><Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></div>
              </div>
              <Button onClick={() => createMutation.mutate(form)} className="w-full bg-primary hover:bg-primary/90">Create Alert</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {alerts.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No alerts" description="Create risk alerts to warn about holiday windows, tariff changes, and port congestion." />
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => (
            <Card key={alert.id}>
              <CardContent className="p-5 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium">{alert.title}</h3>
                    <StatusBadge status={alert.severity} />
                    {!alert.active && <span className="text-xs text-concrete">(inactive)</span>}
                  </div>
                  <p className="text-sm text-concrete">{alert.description}</p>
                  <div className="flex gap-3 text-xs text-concrete mt-2">
                    <span>{alert.category}</span>
                    {alert.start_date && <span>From: {alert.start_date}</span>}
                    {alert.end_date && <span>To: {alert.end_date}</span>}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleMutation.mutate({ id: alert.id, active: !alert.active })}
                >
                  {alert.active ? "Deactivate" : "Activate"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}