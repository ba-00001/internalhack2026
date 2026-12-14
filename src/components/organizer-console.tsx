"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Project = {
  id: string;
  name: string;
  status: "draft" | "submitted";
  submitter_email: string;
  submitter_name: string;
  human_verified: boolean;
  wallet_address: string | null;
  auth_method: string;
  demo_url: string | null;
  challenge_ids: string[];
  updated_at: string;
};

type Stats = {
  drafted: number;
  submitted: number;
  flagged: number;
  total: number;
};

export function OrganizerConsole() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [organizer, setOrganizer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [pRes, eRes] = await Promise.all([
          fetch("/api/projects"),
          fetch("/api/event"),
        ]);
        const pData = await pRes.json();
        const eData = await eRes.json();
        if (!pRes.ok) throw new Error(pData.error || "Failed to load projects");
        setOrganizer(Boolean(pData.organizer || eData.organizer));
        setProjects(pData.projects ?? []);
        setStats(eData.stats ?? null);
        if (!(pData.organizer || eData.organizer)) {
          setError(
            "Organizer view is limited to organizer accounts. You only see your own projects.",
          );
        }
      } catch {
        setError("Failed to load organizer data");
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      {organizer ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <StatCard label="Total projects" value={stats?.total ?? "—"} />
          <StatCard label="Drafts" value={stats?.drafted ?? "—"} hint="Not judging these" />
          <StatCard label="Submitted" value={stats?.submitted ?? "—"} hint="Confirmed" />
          <StatCard label="Needs human check" value={stats?.flagged ?? "—"} />
        </div>
      ) : null}

      <Card className="border-[var(--ohq-line)] shadow-none">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
            {organizer ? "Manage submissions" : "Your projects"}
          </CardTitle>
          <CardDescription>
            {organizer
              ? "Draft vs submitted is explicit. Flag unverified humans before demos."
              : "Full event submissions are visible only to organizer accounts."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? <p className="mb-3 text-sm text-muted-foreground">{error}</p> : null}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Submitter</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trust</TableHead>
                <TableHead>Demo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    No projects yet — create one on Submit.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>
                      <div>{p.submitter_name}</div>
                      <div className="text-xs text-muted-foreground">{p.submitter_email}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="space-x-1">
                      <Badge variant={p.human_verified ? "default" : "outline"}>
                        {p.human_verified ? "Presage OK" : "No liveness"}
                      </Badge>
                      {p.wallet_address ? (
                        <Badge variant="secondary">Solana</Badge>
                      ) : (
                        <Badge variant="outline">{p.auth_method}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-xs">
                      {p.demo_url || "—"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="border-[var(--ohq-line)] shadow-none">
      <CardContent className="pt-5">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="font-[family-name:var(--font-display)] text-3xl">{value}</div>
        {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
      </CardContent>
    </Card>
  );
}
