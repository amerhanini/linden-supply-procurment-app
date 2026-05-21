import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MonoValue from "@/components/brand/MonoValue";
import StatusBadge from "@/components/brand/StatusBadge";
import SavingsBadge from "@/components/brand/SavingsBadge";
import EmptyState from "@/components/brand/EmptyState";
import RiskAlertsWidget from "@/components/dashboard/RiskAlertsWidget";
import { Plus, FolderOpen, DollarSign, TrendingDown, Package } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects", user?.email],
    queryFn: () => base44.entities.Project.filter({ owner_email: user?.email }, "-created_date"),
    enabled: !!user?.email,
  });

  const activeProjects = projects.filter(p => p.status === "active");
  const totalSavings = projects.reduce((sum, p) => sum + (p.total_savings || 0), 0);
  const totalInFlight = projects.reduce((sum, p) => sum + (p.total_linden || 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display text-2xl md:text-3xl">Projects</h1>
          <p className="text-sm text-concrete mt-1">
            {user?.full_name ? `Welcome back, ${user.full_name.split(" ")[0]}` : "Your procurement dashboard"}
          </p>
        </div>
        <Link to="/projects/new">
          <Button className="bg-primary hover:bg-primary/90 gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-concrete font-medium uppercase tracking-wider">Active Projects</p>
                <p className="text-2xl font-bold font-mono-num mt-1">{activeProjects.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-signal/10 flex items-center justify-center">
                <FolderOpen className="w-5 h-5 text-signal" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-concrete font-medium uppercase tracking-wider">In Flight</p>
                <MonoValue className="text-2xl font-bold mt-1">{totalInFlight}</MonoValue>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-concrete font-medium uppercase tracking-wider">Est. Savings</p>
                <MonoValue className="text-2xl font-bold text-foreground mt-1">{totalSavings}</MonoValue>
              </div>
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-concrete" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project List */}
        <div className="lg:col-span-2">
          {projects.length === 0 ? (
            <Card>
              <CardContent>
                <EmptyState
                  icon={FolderOpen}
                  title="Welcome to Linden Supply"
                  description="Start by creating your first project and uploading your construction plan set. Our AI will extract every material by trade."
                  actionLabel="Create Project"
                  onAction={() => navigate("/projects/new")}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {projects.map(project => (
                <Link key={project.id} to={`/projects/${project.id}`}>
                  <Card className="hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-1">
                            <h3 className="font-semibold truncate">{project.name}</h3>
                            <StatusBadge status={project.status} />
                          </div>
                          <p className="text-sm text-concrete truncate">{project.address}</p>
                          <div className="flex items-center gap-4 mt-3 text-xs text-concrete">
                            <span className="font-mono-num">{project.gross_sf?.toLocaleString() || "—"} SF</span>
                            <span>{project.project_type?.replace(/_/g, " ") || "—"}</span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          {project.total_savings > 0 && (
                            <SavingsBadge amount={project.total_savings} pct={project.total_baseline > 0 ? (project.total_savings / project.total_baseline * 100) : null} size="sm" />
                          )}
                          {project.total_linden > 0 && (
                            <div className="mt-2">
                              <MonoValue className="text-sm text-concrete">{project.total_linden}</MonoValue>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Risk Alerts */}
        <div>
          <RiskAlertsWidget />
        </div>
      </div>
    </div>
  );
}