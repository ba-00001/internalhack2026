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

type Challenge = {
  id: string;
  name: string;
  slug: string;
  sponsor: string | null;
  kind: string;
  short_description: string;
};

export function SubmitWizard({ challenges }: { challenges: Challenge[] }) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState<"draft" | "submitted">("draft");
  const [name, setName] = useState("Seasonal OHQ clarity demo");
  const [pitch, setPitch] = useState(
    "Devpost-proof seasonal submissions with Presage anti-bot and Solana easy login.",
  );
  const [description, setDescription] = useState(
    "Prototype bringing Hack Day OHQ Challenges to seasonal hackathons: clear draft vs submitted, roster validation via signed-in identity, Decisions gating, Presage liveness, and optional Solana SIWS.",
  );
  const [technologies, setTechnologies] = useState(
    "Next.js, Cloudflare, Gemini Decision 1, Presage, Solana, Tiger Data, Mastra",
  );
  const [github, setGithub] = useState(
    "https://github.com/ba-00001/internalhack2026",
  );
  const [demo, setDemo] = useState("https://seasonal-ohq.workers.dev");
  const [viewerEmail, setViewerEmail] = useState<string>("");
  const [selected, setSelected] = useState<string[]>([]);
  const [humanVerified, setHumanVerified] = useState(false);
  const [humanScore, setHumanScore] = useState<number | null>(null);
  const [wallet, setWallet] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<
    { key: string; value: string | number; provider: string; confidence: number }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const [localSimAllowed, setLocalSimAllowed] = useState(false);

  useEffect(() => {
    const defaults = challenges
      .filter((c) =>
        [
          "overall",
          "best-decisions-model",
          "best-use-presage",
          "best-use-solana",
          "best-use-cloudflare",
        ].includes(c.slug),
      )
      .map((c) => c.id);
    setSelected(defaults.length ? defaults : challenges.slice(0, 2).map((c) => c.id));
  }, [challenges]);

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

  function toggleChallenge(id: string) {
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

  async function submitNow() {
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
      if (data.project?.status) setStatus(data.project.status);
      setLastMessage(data.message || data.blocked);
      if (!res.ok || data.ok === false) {
        toast.error("Still a DRAFT", { description: data.blocked || data.message });
      } else {
        toast.success("SUBMITTED", {
          description: "Confirmed — not a draft. Organizers can judge this.",
        });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
      <Card className="border-[var(--ohq-line)] shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Project submission
            </CardTitle>
            <StatusBadge status={status} />
          </div>
          <CardDescription>
            Submitter identity comes from your signed-in Cursor account
            {viewerEmail ? ` (${viewerEmail})` : ""}. Presage/Solana proofs are stored
            server-side — the form cannot fake them. Submitting may send a minimal
            non-PII eligibility snapshot to Gemini Decision 1 or DigitalOcean Jev when
            those keys are configured.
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
              <Label htmlFor="description">Description</Label>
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
              <Label htmlFor="demo">Live demo (Cloudflare URL preferred)</Label>
              <Input id="demo" value={demo} onChange={(e) => setDemo(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Challenges</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {challenges.map((c) => {
                const on = selected.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleChallenge(c.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                      on
                        ? "border-[var(--ohq-accent)] bg-[var(--ohq-accent-soft)]"
                        : "border-[var(--ohq-line)] hover:border-[var(--ohq-ink)]/30"
                    }`}
                  >
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.short_description}</div>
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
              Save draft
            </Button>
            <Button disabled={busy || selected.length === 0} onClick={() => void submitNow()}>
              Submit project
            </Button>
          </div>

          {lastMessage ? (
            <Alert>
              <AlertTitle>Status message</AlertTitle>
              <AlertDescription>{lastMessage}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-[var(--ohq-line)] shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Presage anti-bot</CardTitle>
            <CardDescription>
              Server evaluates vitals and stores an attestation on your account.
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
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void runLiveness("human")}
                >
                  Simulate human
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void runLiveness("spoof")}
                >
                  Simulate spoof
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void runLiveness("bot")}
                >
                  Simulate bot
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Cloud mode needs a Presage SmartSpectra session id from the SDK — client
                vitals presets are disabled.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-[var(--ohq-line)] shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Solana easy login</CardTitle>
            <CardDescription>
              Production: Phantom SIWS + ed25519 verify. Local: simulated attest only.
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
          <Card className="border-[var(--ohq-line)] shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Decisions model output</CardTitle>
              <CardDescription>
                Gemini Decision 1 when GEMINI_API_KEY is set; otherwise local heuristics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {decisions.map((d) => (
                <div
                  key={d.key}
                  className="flex items-center justify-between gap-2 rounded-md border border-[var(--ohq-line)] px-3 py-2 text-sm"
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
