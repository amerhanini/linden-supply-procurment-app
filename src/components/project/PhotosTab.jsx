import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Camera, Upload, CheckCircle, AlertTriangle } from "lucide-react";

const MOCK_PHOTOS = [
  { id: "1", description: "Door package delivery — 64 units", timestamp: "2025-01-18 09:42", ai_match_status: "completed", flags: [] },
  { id: "2", description: "Steel frame delivery #2", timestamp: "2025-01-15 14:20", ai_match_status: "failed", flags: ["Qty mismatch: 48 frames received vs 52 on PO"] },
];

export default function PhotosTab({ projectId }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setUploading(false);
    alert(`Photo uploaded: ${file_url}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Delivery Photos</h2>
          <p className="text-xs text-concrete mt-0.5">AI verification cross-checks photos against PO line items.</p>
        </div>
        <label>
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleUpload} />
          <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90 cursor-pointer" asChild={false} disabled={uploading}>
            <span><Upload className="w-4 h-4 mr-1.5" />{uploading ? "Uploading…" : "Upload Photo"}</span>
          </Button>
        </label>
      </div>

      {MOCK_PHOTOS.length === 0 ? (
        <EmptyState icon={Camera} title="No delivery photos" description="Site supervisors upload delivery photos from the field. AI verifies against PO line items." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOCK_PHOTOS.map(photo => (
            <Card key={photo.id} className={photo.flags?.length > 0 ? "border-warn/40" : ""}>
              <CardContent className="p-4">
                <div className="w-full h-40 bg-muted rounded-lg mb-3 flex items-center justify-center">
                  <Camera className="w-10 h-10 text-concrete" />
                </div>
                <p className="text-sm font-medium">{photo.description}</p>
                <p className="font-mono-num text-xs text-concrete mt-0.5">{photo.timestamp}</p>
                <div className="mt-2 flex items-center gap-2">
                  {photo.ai_match_status === "completed" ? (
                    <span className="flex items-center gap-1 text-xs text-pass"><CheckCircle className="w-3.5 h-3.5" />AI Verified</span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-warn"><AlertTriangle className="w-3.5 h-3.5" />Flags Found</span>
                  )}
                </div>
                {photo.flags?.map((f, i) => (
                  <p key={i} className="text-xs text-warn mt-1.5 bg-warn/5 px-2 py-1 rounded border border-warn/20">{f}</p>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}