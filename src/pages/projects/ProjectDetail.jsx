import React from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/brand/StatusBadge";
import { ArrowLeft, ShieldOff } from "lucide-react";

import PlansTab from "@/components/project/PlansTab";
import TakeoffTab from "@/components/project/TakeoffTab";
import RFQsTab from "@/components/project/RFQsTab";
import QuotesTab from "@/components/project/QuotesTab";
import BidSheetTab from "@/components/project/BidSheetTab";
import POsTab from "@/components/project/POsTab";
import ShipmentsTab from "@/components/project/ShipmentsTab";
import TeamTab from "@/components/project/TeamTab";
import BuyoutTab from "@/components/project/BuyoutTab";
import SubmittalsTab from "@/components/project/SubmittalsTab";
import ChangeOrdersTab from "@/components/project/ChangeOrdersTab";
import RFIsTab from "@/components/project/RFIsTab";
import PunchListTab from "@/components/project/PunchListTab";
import ScheduleTab from "@/components/project/ScheduleTab";
import PhotosTab from "@/components/project/PhotosTab";

const TABS = [
  { label: "Plans",      value: "plans" },
  { label: "Takeoff",    value: "takeoff" },
  { label: "RFQs",       value: "rfqs" },
  { label: "Quotes",     value: "quotes" },
  { label: "Bid Sheet",  value: "bid-sheet" },
  { label: "POs",        value: "pos" },
  { label: "Shipments",  value: "shipments" },
  { label: "Submittals", value: "submittals" },
  { label: "COs",        value: "change-orders" },
  { label: "RFIs",       value: "rfis" },
  { label: "Punch",      value: "punch" },
  { label: "Schedule",   value: "schedule" },
  { label: "Photos",     value: "photos" },
  { label: "Buyout",     value: "buyout" },
  { label: "Team",       value: "team" },
];

export default function ProjectDetail() {
  const navigate = useNavigate();
  const { id: projectId } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const activeTab = urlParams.get("tab") || "plans";

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    select: data => data?.[0],
    enabled: !!projectId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-10 text-center">
        <p className="text-concrete">Project not found.</p>
        <Link to="/dashboard"><Button className="mt-4">Back to Dashboard</Button></Link>
      </div>
    );
  }

  // Access guard
  const isAdmin = currentUser?.role === "linden_admin" || currentUser?.role === "admin";
  if (currentUser && project.owner_email && project.owner_email !== currentUser.email && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <ShieldOff className="w-12 h-12 text-concrete mb-4" />
        <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
        <p className="text-concrete text-sm max-w-sm">This project is private. Only the project owner can view it.</p>
        <Link to="/dashboard"><Button className="mt-6">Back to Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-sm text-concrete hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-display text-2xl">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <div className="flex items-center gap-4 text-sm text-concrete">
          <span>{project.address}</span>
          {project.gross_sf && <span className="font-mono-num">{project.gross_sf.toLocaleString()} SF</span>}
          {project.project_type && <span className="capitalize">{project.project_type.replace(/_/g, " ")}</span>}
        </div>
      </div>

      <Tabs defaultValue={activeTab} className="w-full">
        <TabsList className="bg-paper border border-border mb-6 flex-wrap h-auto gap-0.5 p-1 w-full justify-start">
          {TABS.map(t => (
            <TabsTrigger key={t.value} value={t.value} className="text-xs">{t.label}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="plans"><PlansTab projectId={projectId} /></TabsContent>
        <TabsContent value="takeoff"><TakeoffTab projectId={projectId} /></TabsContent>
        <TabsContent value="rfqs"><RFQsTab projectId={projectId} /></TabsContent>
        <TabsContent value="quotes"><QuotesTab projectId={projectId} /></TabsContent>
        <TabsContent value="bid-sheet"><BidSheetTab projectId={projectId} /></TabsContent>
        <TabsContent value="pos"><POsTab projectId={projectId} /></TabsContent>
        <TabsContent value="shipments"><ShipmentsTab projectId={projectId} /></TabsContent>
        <TabsContent value="submittals"><SubmittalsTab projectId={projectId} /></TabsContent>
        <TabsContent value="change-orders"><ChangeOrdersTab projectId={projectId} /></TabsContent>
        <TabsContent value="rfis"><RFIsTab projectId={projectId} /></TabsContent>
        <TabsContent value="punch"><PunchListTab projectId={projectId} /></TabsContent>
        <TabsContent value="schedule"><ScheduleTab projectId={projectId} /></TabsContent>
        <TabsContent value="photos"><PhotosTab projectId={projectId} /></TabsContent>
        <TabsContent value="buyout"><BuyoutTab projectId={projectId} /></TabsContent>
        <TabsContent value="team"><TeamTab projectId={projectId} /></TabsContent>
      </Tabs>
    </div>
  );
}