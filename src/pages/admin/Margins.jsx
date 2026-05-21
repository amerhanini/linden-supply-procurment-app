import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Save } from "lucide-react";

export default function Margins() {
  const queryClient = useQueryClient();

  const { data: trades = [], isLoading } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list("name"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, margin }) => base44.entities.Trade.update(id, { default_margin_pct: Number(margin) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trades"] });
      toast.success("Margin updated");
    },
  });

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <h1 className="text-display text-2xl mb-2">Margin Configuration</h1>
      <p className="text-sm text-concrete mb-8">Set default Linden margin per trade. Applied to all new landed cost calculations.</p>

      <Card>
        <CardHeader className="border-b border-border">
          <div className="grid grid-cols-3 text-xs font-display uppercase tracking-wider text-concrete">
            <span>Trade</span>
            <span className="text-center">Current Margin</span>
            <span className="text-right">Action</span>
          </div>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {trades.map(trade => (
            <div key={trade.id} className="grid grid-cols-3 items-center p-4">
              <span className="font-medium capitalize">{trade.name}</span>
              <div className="flex justify-center">
                <div className="relative w-24">
                  <Input
                    type="number"
                    defaultValue={trade.default_margin_pct || 12}
                    className="font-mono-num text-center pr-6"
                    id={`margin-${trade.id}`}
                    step="0.5"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-concrete text-sm">%</span>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1"
                  onClick={() => {
                    const val = document.getElementById(`margin-${trade.id}`)?.value;
                    updateMutation.mutate({ id: trade.id, margin: val });
                  }}
                >
                  <Save className="w-3.5 h-3.5" /> Save
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}