import React, { useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/brand/StatusBadge";
import ConfidenceBadge from "@/components/brand/ConfidenceBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Upload, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PlansTab({ projectId }) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const queryClient = useQueryClient();

  const { data: planSets = [] } = useQuery({
    queryKey: ["planSets", projectId],
    queryFn: () => base44.entities.PlanSet.filter({ project_id: projectId }),
  });

  const handleUpload = useCallback(async (files) => {
    if (!files?.length) return;
    setUploading(true);
    for (const file of files) {
      if (file.type !== "application/pdf") {
        toast.error(`${file.name} is not a PDF file`);
        continue;
      }
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.PlanSet.create({
        project_id: projectId,
        file_url,
        version: planSets.length + 1,
        parse_status: "pending",
      });
      toast.success(`${file.name} uploaded`);
    }
    queryClient.invalidateQueries({ queryKey: ["planSets", projectId] });
    setUploading(false);
  }, [projectId, planSets.length, queryClient]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragActive(false);
    handleUpload(e.dataTransfer.files);
  }, [handleUpload]);

  return (
    <div>
      {/* Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors mb-6 ${
          dragActive ? "border-primary bg-primary/5" : "border-border hover:border-concrete"
        }`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-concrete">Uploading plan set...</p>
          </div>
        ) : (
          <label className="cursor-pointer flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
              <Upload className="w-7 h-7 text-concrete" />
            </div>
            <div>
              <p className="font-medium">Drag and drop plan PDFs here</p>
              <p className="text-sm text-concrete mt-1">or click to browse. Supports full architectural sets.</p>
            </div>
            <input type="file" accept=".pdf" multiple className="hidden" onChange={e => handleUpload(e.target.files)} />
          </label>
        )}
      </div>

      {/* Plan Sets */}
      {planSets.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No plans uploaded"
          description="Upload your construction plan PDFs to start the AI takeoff process. The system will extract items trade by trade."
        />
      ) : (
        <div className="space-y-3">
          {planSets.map(plan => (
            <Card key={plan.id}>
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Plan Set v{plan.version}</p>
                    <p className="text-xs text-concrete mt-0.5">
                      {plan.sheets_count || 0} sheets
                      {plan.created_date && ` · Uploaded ${new Date(plan.created_date).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {plan.parse_confidence != null && <ConfidenceBadge score={plan.parse_confidence} />}
                  <StatusBadge status={plan.parse_status} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}