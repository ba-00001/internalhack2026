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

export function CoachDesk() {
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
        if (!pRes.ok) throw new Error(pData.error || "Failed to load reports");
        setOrganizer(Boolean(pData.organizer || eData.organizer));
        setProjects(pData.projects ?? []);
        setStats(eData.stats ?? null);
        if (!(pData.organizer || eData.organizer)) {
          setError(
            "Coach queue is limited to organizer accounts. You only see your own fit reports.",
          );
        }
      } catch {
        setError("Failed to load coach desk data");
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      {organizer ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <StatCard label="Total reports" value={stats?.total ?? "—"} />
          <StatCard label="Drafts" value={stats?.drafted ?? "—"} hint="Not locked" />
          <StatCard label="Locked fits" value={stats?.submitted ?? "—"} hint="Ready for coaches" />
          <StatCard label="Needs human check" value={stats?.flagged ?? "—"} />
        </div>
      ) : null}

      {error ? (
        <p className="rounded-lg border border-[var(--mlh-light-gray)] bg-[var(--mlh-washed-yellow)] px-4 py-3 text-sm text-[var(--mlh-near-black)]">
          {error}
        </p>
      ) : null}

      <Card className="border-[var(--mlh-light-gray)] shadow-none">
        <CardHeader>
          <CardTitle className="text-[var(--mlh-navy)]">Fit reports</CardTitle>
          <CardDescription>
            Locked reports show Decisions-ranked prize fit for coaching conversations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trust</TableHead>
                <TableHead>Tracks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-[var(--mlh-gray)]">
                    No reports yet. Run a fit from /fit.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-semibold text-[var(--mlh-navy)]">{p.name}</div>
                      <div className="truncate font-mono text-[10px] text-[var(--mlh-gray)]">
                        {p.demo_url || p.id}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>{p.submitter_name}</div>
                      <div className="text-xs text-[var(--mlh-gray)]">{p.submitter_email}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="space-x-1">
                      {p.human_verified ? (
                        <Badge className="bg-[var(--mlh-washed-blue)] text-[var(--mlh-blue)]">
                          Presage
                        </Badge>
                      ) : (
                        <Badge variant="outline">No Presage</Badge>
                      )}
                      {p.wallet_address ? (
                        <Badge className="bg-[var(--mlh-washed-yellow)] text-[var(--mlh-near-black)]">
                          Solana
                        </Badge>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {p.challenge_ids?.length ?? 0}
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
    <div className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] p-4">
      <p className="mlh-label">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-[var(--mlh-navy)]">{value}</p>
      {hint ? <p className="text-xs text-[var(--mlh-gray)]">{hint}</p> : null}
    </div>
  );
}
