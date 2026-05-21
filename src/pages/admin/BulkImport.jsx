import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Download, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";

const SKU_TEMPLATE = "internal_code,description,trade,unit,tier,priority,estimated_savings_pct_low,estimated_savings_pct_high,target_origin_country,required_certs,published\nCT-1,12x24 Porcelain Floor Tile,Flooring,SF,TIER_1,HIGH,40,55,China,\"ASTM C373,ISO 10545\",true";
const SUPPLIER_TEMPLATE = "name,country,factory_address,vetting_status,contact_email,trade_slugs\nABC Tile Co.,China,123 Factory Rd Foshan,pending,contact@abc.com,flooring";

function parseCSV(text) {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map(line => {
    const values = [];
    let cur = "", inQ = false;
    for (const ch of line) {
      if (ch === '"') { inQ = !inQ; }
      else if (ch === "," && !inQ) { values.push(cur.trim()); cur = ""; }
      else { cur += ch; }
    }
    values.push(cur.trim());
    return headers.reduce((obj, h, i) => { obj[h] = values[i] || ""; return obj; }, {});
  });
}

export default function BulkImport() {
  const qc = useQueryClient();
  const fileRef = useRef(null);
  const [entityType, setEntityType] = useState("SKU");
  const [preview, setPreview] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [errors, setErrors] = useState([]);
  const [file, setFile] = useState(null);

  const validate = (rows, type) => {
    const errs = [];
    if (type === "SKU") {
      rows.forEach((r, i) => {
        if (!r.internal_code) errs.push(`Row ${i+1}: internal_code required`);
        if (!r.description) errs.push(`Row ${i+1}: description required`);
      });
    }
    return errs;
  };

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => {
      const rows = parseCSV(e.target.result);
      if (rows.length > 0) {
        setHeaders(Object.keys(rows[0]));
        setPreview(rows);
        setErrors(validate(rows, entityType));
      }
    };
    reader.readAsText(f);
  };

  const importMutation = useMutation({
    mutationFn: async () => {
      const entity = entityType === "SKU" ? base44.entities.SKU : base44.entities.Manufacturer;
      const results = await Promise.allSettled(preview.map(row => {
        const clean = { ...row };
        if (clean.published) clean.published = clean.published === "true";
        if (clean.target_origin_country) clean.target_origin_country = clean.target_origin_country.split(",").map(s=>s.trim());
        if (clean.required_certs) clean.required_certs = clean.required_certs.split(",").map(s=>s.trim());
        return entity.create(clean);
      }));
      const success = results.filter(r => r.status === "fulfilled").length;
      const fail = results.filter(r => r.status === "rejected").length;
      return { success, fail };
    },
    onSuccess: ({ success, fail }) => {
      qc.invalidateQueries(["skus"]);
      toast.success(`Imported ${success} rows${fail > 0 ? `, ${fail} failed` : ""}`);
      setPreview([]);
      setFile(null);
    },
    onError: () => toast.error("Import failed"),
  });

  const downloadTemplate = () => {
    const content = entityType === "SKU" ? SKU_TEMPLATE : SUPPLIER_TEMPLATE;
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(content);
    a.download = `${entityType.toLowerCase()}-template.csv`;
    a.click();
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <h1 className="text-display text-2xl md:text-3xl mb-1">Bulk Import</h1>
      <p className="text-sm text-concrete mb-8">Upload a CSV to create multiple records at once.</p>

      <div className="flex gap-4 mb-6 flex-wrap">
        <Select value={entityType} onValueChange={setEntityType}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="SKU">SKUs</SelectItem>
            <SelectItem value="Supplier">Suppliers</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" className="gap-2" onClick={downloadTemplate}>
          <Download className="w-4 h-4" /> Download Template
        </Button>
      </div>

      {/* Drop zone */}
      <div
        className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer hover:border-primary/40 hover:bg-muted/20 transition-colors mb-6"
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
        onDragOver={e => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
      >
        <Upload className="w-8 h-8 text-concrete mx-auto mb-2" />
        {file ? (
          <p className="text-sm font-medium text-primary">{file.name} — {preview.length} rows detected</p>
        ) : (
          <p className="text-sm text-concrete">Drag & drop CSV or click to select</p>
        )}
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
      </div>

      {errors.length > 0 && (
        <div className="mb-4 bg-fail/10 border border-fail/30 rounded-xl p-4">
          <p className="text-sm font-semibold text-fail mb-2 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Validation Errors</p>
          <ul className="text-xs text-fail space-y-1">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}

      {preview.length > 0 && (
        <>
          <div className="border border-border rounded-xl overflow-x-auto mb-4">
            <table className="text-xs w-full">
              <thead className="bg-muted border-b border-border">
                <tr>{headers.map(h => <th key={h} className="text-left px-3 py-2 font-medium text-concrete">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {preview.slice(0, 10).map((row, i) => (
                  <tr key={i}>{headers.map(h => <td key={h} className="px-3 py-2 truncate max-w-32">{row[h]}</td>)}</tr>
                ))}
              </tbody>
            </table>
            {preview.length > 10 && <p className="text-xs text-concrete text-center py-2">… and {preview.length - 10} more rows</p>}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => { setPreview([]); setFile(null); setErrors([]); }}>Clear</Button>
            <Button
              className="bg-primary hover:bg-primary/90 gap-2"
              disabled={importMutation.isPending || errors.length > 0}
              onClick={() => importMutation.mutate()}
            >
              {importMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Import {preview.length} rows
            </Button>
          </div>
        </>
      )}
    </div>
  );
}