"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Prize = {
  id: string;
  name: string;
  slug: string;
  sponsor: string | null;
  kind: string;
  short_description: string;
};

type FitRow = {
  key: string;
  value: string | number;
  provider: string;
  confidence: number;
};

type ChallengeFit = {
  challenge_id: string;
  name: string;
  slug: string;
  score: number | null;
  label: string | null;
};

export function FitWizard({ prizes }: { prizes: Prize[] }) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState<"draft" | "submitted">("draft");
  const [name, setName] = useState("PrizeFit advisor");
  const [pitch, setPitch] = useState(
    "Decisions-ranked partner prize advisor for MLH Internal Hackathon builders and coaches.",
  );
  const [description, setDescription] = useState(
    "PrizeFit helps MLHers pick which event and partner prizes to chase. Gemini Decision 1 scores fit from a minimal project snapshot. Presage and Solana optionally harden locked reports for the coach desk. Not a rebuild of OHQ Challenges.",
  );
  const [technologies, setTechnologies] = useState(
    "Next.js, Gemini Decision 1, Cloudflare, Presage, Solana, Postgres",
  );
  const [github, setGithub] = useState(
    "https://github.com/ba-00001/internalhack2026",
  );
  const [demo, setDemo] = useState("");
  const [viewerEmail, setViewerEmail] = useState<string>("");
  const [selected, setSelected] = useState<string[]>([]);
  const [humanVerified, setHumanVerified] = useState(false);
  const [humanScore, setHumanScore] = useState<number | null>(null);
  const [wallet, setWallet] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<FitRow[]>([]);
  const [challengeFits, setChallengeFits] = useState<ChallengeFit[]>([]);
  const [busy, setBusy] = useState(false);
  const [localSimAllowed, setLocalSimAllowed] = useState(false);

  useEffect(() => {
    const defaults = prizes
      .filter((c) =>
        [
          "overall",
          "best-decisions-model",
          "best-use-mlh-partner",
          "best-use-cloudflare",
          "best-use-presage",
          "best-use-solana",
          "tools-for-mlhers",
        ].includes(c.slug),
      )
      .map((c) => c.id);
    setSelected(defaults.length ? defaults : prizes.slice(0, 4).map((c) => c.id));
  }, [prizes]);

  useEffect(() => {
    void (async () => {
      const [pRes, lRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/liveness"),
      ]);
      const data = await pRes.json().catch(() => ({}));
      const live = await lRes.json().catch(() => ({}));
      if (data.viewer?.email) setViewerEmail(data.viewer.email);
      setLocalSimAllowed(Boolean(live.localSimAllowed));
    })();
  }, []);

  const techList = useMemo(
    () =>
      technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [technologies],
  );

  function togglePrize(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function saveDraft(): Promise<string | null> {
    setBusy(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: projectId ?? undefined,
          name,
          short_description: pitch,
          description,
          technologies: techList,
          github_url: github,
          demo_url: demo,
          team_members: viewerEmail ? [viewerEmail] : [],
          challenge_ids: selected,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setProjectId(data.project.id);
      setStatus(data.project.status);
      setHumanVerified(Boolean(data.project.human_verified));
      setHumanScore(data.project.human_score);
      setWallet(data.project.wallet_address);
      setLastMessage(data.message);
      toast.message("Saved", { description: data.message });
      return data.project.id as string;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function runLiveness(preset: "human" | "bot" | "spoof") {
    setBusy(true);
    try {
      const res = await fetch("/api/liveness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preset }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Liveness failed");
      setHumanVerified(Boolean(data.attested));
      setHumanScore(data.result?.score ?? null);
      toast[data.attested ? "success" : "error"](
        data.attested ? "Human attested (Presage)" : "Not attested",
        { description: data.message },
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Liveness failed");
    } finally {
      setBusy(false);
    }
  }

  async function bindSolanaLocal() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/solana/dev-attest", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Solana attest failed");
      setWallet(data.wallet_address);
      toast.success("Local Solana attest stored", {
        description: "Production requires a real wallet ed25519 signature.",
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Solana auth failed");
    } finally {
      setBusy(false);
    }
  }

  async function runFitAndLock() {
    const id = projectId ?? (await saveDraft());
    if (!id) return;
    setBusy(true);
    try {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name,
          short_description: pitch,
          description,
          technologies: techList,
          github_url: github,
          demo_url: demo,
          team_members: viewerEmail ? [viewerEmail] : [],
          challenge_ids: selected,
        }),
      });

      const res = await fetch(`/api/projects/${id}/submit`, { method: "POST" });
      const data = await res.json();
      setDecisions(data.decisions ?? []);
      setChallengeFits(data.challenge_fits ?? []);
      if (data.project?.status) setStatus(data.project.status);
      setLastMessage(data.message || data.blocked);
      if (!res.ok || data.ok === false) {
        toast.error("Report still a draft", {
          description: data.blocked || data.message,
        });
      } else {
        toast.success("Fit locked", {
          description: "Coach desk can review this ranked prize fit.",
        });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Fit failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
      <Card className="border-[var(--mlh-light-gray)] shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-2xl font-extrabold text-[var(--mlh-navy)]">
              Project brief
            </CardTitle>
            <StatusBadge status={status} />
          </div>
          <CardDescription>
            Identity from your signed-in Cursor account
            {viewerEmail ? ` (${viewerEmail})` : ""}. Presage/Solana proofs are
            server-side only. Running a fit may send a minimal non-PII snapshot to Gemini
            Decision 1 or DigitalOcean Jev when those keys are configured.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Project name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pitch">One-line pitch</Label>
              <Input id="pitch" value={pitch} onChange={(e) => setPitch(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">What you built / plan to build</Label>
              <Textarea
                id="description"
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="tech">Technologies</Label>
              <Input
                id="tech"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github">GitHub</Label>
              <Input id="github" value={github} onChange={(e) => setGithub(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="demo">Live demo URL</Label>
              <Input id="demo" value={demo} onChange={(e) => setDemo(e.target.value)} placeholder="https://….workers.dev" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Prize tracks to score</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {prizes.map((c) => {
                const on = selected.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => togglePrize(c.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                      on
                        ? "border-[var(--mlh-blue)] bg-[var(--mlh-washed-blue)]"
                        : "border-[var(--mlh-light-gray)] hover:border-[var(--mlh-blue)]/40"
                    }`}
                  >
                    <div className="font-semibold text-[var(--mlh-navy)]">{c.name}</div>
                    <div className="text-xs text-[var(--mlh-gray)]">{c.short_description}</div>
                    <div className="mt-1 flex gap-1">
                      <Badge variant="outline">{c.kind}</Badge>
                      {c.sponsor ? <Badge variant="secondary">{c.sponsor}</Badge> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={() => void saveDraft()}>
              Save draft report
            </Button>
            <Button
              className="mlh-cta border-0 font-bold text-[var(--mlh-black)] hover:bg-[var(--mlh-yellow)]"
              disabled={busy || selected.length === 0}
              onClick={() => void runFitAndLock()}
            >
              Run fit &amp; lock
            </Button>
          </div>

          {lastMessage ? (
            <Alert>
              <AlertTitle>Status</AlertTitle>
              <AlertDescription>{lastMessage}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {challengeFits.length ? (
          <Card className="border-[var(--mlh-light-gray)] shadow-none">
            <CardHeader>
              <CardTitle className="text-lg text-[var(--mlh-navy)]">Ranked prize fit</CardTitle>
              <CardDescription>
                Higher score = stronger claim for that track based on your brief.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[...challengeFits]
                .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
                .map((row) => (
                  <div
                    key={row.challenge_id}
                    className="flex items-center justify-between gap-2 rounded-md border border-[var(--mlh-light-gray)] px-3 py-2 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-[var(--mlh-navy)]">{row.name}</div>
                      <div className="font-mono text-[10px] uppercase text-[var(--mlh-gray)]">
                        {row.label ?? "scored"}
                      </div>
                    </div>
                    <div className="font-mono text-sm font-bold text-[var(--mlh-blue)]">
                      {row.score != null ? row.score.toFixed(2) : "—"}
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        ) : null}

        <Card className="border-[var(--mlh-light-gray)] shadow-none">
          <CardHeader>
            <CardTitle className="text-lg text-[var(--mlh-navy)]">Presage anti-bot</CardTitle>
            <CardDescription>
              Optional when locking a report for coaches. Server attestation only.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm">
              {humanVerified ? (
                <span className="text-emerald-700">
                  Attested human · score {humanScore?.toFixed(2)}
                </span>
              ) : (
                <span className="text-amber-700">Not attested yet</span>
              )}
            </div>
            {localSimAllowed ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => void runLiveness("human")}>
                  Simulate human
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runLiveness("spoof")}>
                  Simulate spoof
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runLiveness("bot")}>
                  Simulate bot
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Cloud mode needs a Presage SmartSpectra session — client presets are disabled.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-[var(--mlh-light-gray)] shadow-none">
          <CardHeader>
            <CardTitle className="text-lg text-[var(--mlh-navy)]">Solana easy login</CardTitle>
            <CardDescription>
              Production: Phantom SIWS + ed25519. Local: simulated attest only.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="break-all text-sm text-muted-foreground">
              {wallet ? `Bound: ${wallet}` : "No wallet attested yet"}
            </div>
            <Button size="sm" disabled={busy} onClick={() => void bindSolanaLocal()}>
              Local SIWS attest
            </Button>
          </CardContent>
        </Card>

        {decisions.length ? (
          <Card className="border-[var(--mlh-light-gray)] shadow-none">
            <CardHeader>
              <CardTitle className="text-lg text-[var(--mlh-navy)]">Decisions raw output</CardTitle>
              <CardDescription>
                Gemini Decision 1 when GEMINI_API_KEY is set; otherwise local heuristics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {decisions.map((d) => (
                <div
                  key={d.key}
                  className="flex items-center justify-between gap-2 rounded-md border border-[var(--mlh-light-gray)] px-3 py-2 text-sm"
                >
                  <span className="font-medium">{d.key}</span>
                  <span className="text-muted-foreground">
                    {String(d.value)} · {d.provider}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
