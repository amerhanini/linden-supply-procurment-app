import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Link } from "react-router-dom";
import { Plus, Search, Factory, MapPin, Globe, ShieldCheck } from "lucide-react";

export default function Suppliers() {
  const [search, setSearch] = useState("");

  const { data: manufacturers = [], isLoading } = useQuery({
    queryKey: ["manufacturers"],
    queryFn: () => base44.entities.Manufacturer.list("-created_date"),
  });

  const filtered = manufacturers.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.country?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display text-2xl">Supplier Directory</h1>
          <p className="text-sm text-concrete mt-1">{manufacturers.length} manufacturers in network</p>
        </div>
        <Link to="/admin/suppliers/new">
          <Button className="bg-primary hover:bg-primary/90 gap-2">
            <Plus className="w-4 h-4" /> Add Manufacturer
          </Button>
        </Link>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-concrete" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or country..."
          className="pl-10"
        />
      </div>

      {filtered.length === 0 && !isLoading ? (
        <EmptyState
          icon={Factory}
          title={search ? "No results" : "No manufacturers yet"}
          description={search ? "Try a different search." : "Add your first manufacturer to build the Linden network."}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(m => (
            <Card key={m.id} className="hover:border-primary/20 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{m.name}</h3>
                      <StatusBadge status={m.vetting_status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-concrete mt-2">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3" /> {m.country}
                      </span>
                      {m.factory_address && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {m.factory_address}
                        </span>
                      )}
                      {m.export_history_years && (
                        <span>{m.export_history_years}yr export history</span>
                      )}
                    </div>
                    {m.certifications?.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-pass" />
                        <span className="text-xs text-pass">{m.certifications.join(", ")}</span>
                      </div>
                    )}
                    {m.incoterms_supported?.length > 0 && (
                      <div className="flex gap-1.5 mt-2">
                        {m.incoterms_supported.map(inc => (
                          <span key={inc} className="text-xs font-mono-num px-1.5 py-0.5 bg-muted rounded">{inc}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}