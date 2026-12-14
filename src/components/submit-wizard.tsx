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

type Project = {
  id: string;
  status: "draft" | "submitted";
  name: string;
  short_description: string;
  description: string;
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  video_url: string | null;
  submitter_email: string;
  submitter_name: string;
  team_members: string[];
  auth_method: string;
  wallet_address: string | null;
  human_verified: boolean;
  human_score: number | null;
};

export function SubmitWizard({ challenges }: { challenges: Challenge[] }) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState<"draft" | "submitted">("draft");
  const [name, setName] = useState("Seasonal OHQ clarity demo");
  const [pitch, setPitch] = useState(
    "Devpost-proof seasonal submissions with Presage anti-bot and Solana easy login.",
  );
  const [description, setDescription] = useState(
    "Prototype bringing Hack Day OHQ Challenges to seasonal hackathons: clear draft vs submitted, roster validation, Decisions gating, Presage liveness, and optional Solana SIWS.",
  );
  const [technologies, setTechnologies] = useState(
    "Next.js, Cloudflare, Gemini Decision 1, Presage, Solana, Tiger Data, Mastra",
  );
  const [github, setGithub] = useState("https://github.com/ba-00001/internalhack2026");
  const [demo, setDemo] = useState("https://seasonal-ohq.workers.dev");
  const [email, setEmail] = useState("brian@mlh.io");
  const [submitterName, setSubmitterName] = useState("Brian");
  const [selected, setSelected] = useState<string[]>([]);
  const [humanVerified, setHumanVerified] = useState(false);
  const [humanScore, setHumanScore] = useState<number | null>(null);
  const [wallet, setWallet] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState("demo");
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<
    { key: string; value: string | number; provider: string; confidence: number }[]
  >([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const defaults = challenges
      .filter((c) =>
        ["overall", "best-decisions-model", "best-use-presage", "best-use-solana", "best-use-cloudflare"].includes(
          c.slug,
        ),
      )
      .map((c) => c.id);
    setSelected(defaults.length ? defaults : challenges.slice(0, 2).map((c) => c.id));
  }, [challenges]);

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

  async function saveDraft() {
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
          submitter_email: email,
          submitter_name: submitterName,
          team_members: [submitterName],
          challenge_ids: selected,
          auth_method: authMethod,
          wallet_address: wallet,
          human_verified: humanVerified,
          human_score: humanScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setProjectId(data.project.id);
      setStatus(data.project.status);
      setLastMessage(data.message);
      toast.message("Saved as DRAFT", {
        description: "Not submitted yet — organizers will not judge a draft.",
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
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
      setHumanVerified(Boolean(data.result.human));
      setHumanScore(data.result.score);
      toast[data.result.human ? "success" : "error"](
        data.result.human ? "Human verified (Presage)" : "Looks like a bot",
        { description: data.result.reasons?.slice(0, 2).join(" · ") },
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Liveness failed");
    } finally {
      setBusy(false);
    }
  }

  async function bindSolanaDemo() {
    setBusy(true);
    try {
      const challengeRes = await fetch("/api/auth/solana/challenge", {
        method: "POST",
      });
      const challengeData = await challengeRes.json();
      if (!challengeRes.ok) throw new Error(challengeData.error || "Challenge failed");

      const address = "So1anaOHQPilot111111111111111111111111111";
      const verifyRes = await fetch("/api/auth/solana/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          nonce: challengeData.challenge.nonce,
          demo: true,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || "Verify failed");
      setWallet(verifyData.wallet_address);
      setAuthMethod("solana-siws");
      toast.success("Solana identity bound", {
        description: "Passwordless SIWS demo signature accepted.",
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Solana auth failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitNow() {
    if (!projectId) {
      await saveDraft();
    }
    const id = projectId;
    if (!id) {
      // saveDraft sets state async — re-save inline
      setBusy(true);
      try {
        const saveRes = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            short_description: pitch,
            description,
            technologies: techList,
            github_url: github,
            demo_url: demo,
            submitter_email: email,
            submitter_name: submitterName,
            team_members: [submitterName],
            challenge_ids: selected,
            auth_method: authMethod,
            wallet_address: wallet,
            human_verified: humanVerified,
            human_score: humanScore,
          }),
        });
        const saved = await saveRes.json();
        if (!saveRes.ok) throw new Error(saved.error || "Save failed");
        setProjectId(saved.project.id);
        await finalizeSubmit(saved.project.id);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Submit failed");
        setBusy(false);
      }
      return;
    }
    await finalizeSubmit(id);
  }

  async function finalizeSubmit(id: string) {
    setBusy(true);
    try {
      // Persist latest fields first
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
          submitter_email: email,
          submitter_name: submitterName,
          team_members: [submitterName],
          challenge_ids: selected,
          auth_method: authMethod,
          wallet_address: wallet,
          human_verified: humanVerified,
          human_score: humanScore,
        }),
      });

      const res = await fetch(`/api/projects/${id}/submit`, { method: "POST" });
      const data = await res.json();
      setDecisions(data.decisions ?? []);
      setStatus(data.project?.status ?? status);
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
            Saving creates a draft. Only Submit Project marks it submitted — the Devpost
            confusion this pilot fixes.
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
            <div className="space-y-2">
              <Label htmlFor="email">Submitter email (must be on roster)</Label>
              <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="submitter">Display name</Label>
              <Input
                id="submitter"
                value={submitterName}
                onChange={(e) => setSubmitterName(e.target.value)}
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
              Human sensing / liveness before accept — stops spam submitters that look
              registered.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm">
              {humanVerified ? (
                <span className="text-emerald-700">
                  Verified human · score {humanScore?.toFixed(2)}
                </span>
              ) : (
                <span className="text-amber-700">Not verified — submit will stay draft</span>
              )}
            </div>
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
          </CardContent>
        </Card>

        <Card className="border-[var(--ohq-line)] shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Solana easy login</CardTitle>
            <CardDescription>
              Optional Sign-In With Solana — cryptographic identity without another
              password.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="break-all text-sm text-muted-foreground">
              {wallet ? `Bound: ${wallet}` : "No wallet bound yet"}
            </div>
            <Button size="sm" disabled={busy} onClick={() => void bindSolanaDemo()}>
              Demo SIWS bind
            </Button>
          </CardContent>
        </Card>

        {decisions.length ? (
          <Card className="border-[var(--ohq-line)] shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Decisions model output</CardTitle>
              <CardDescription>
                Gemini Decision 1 / Jev in cloud, local heuristics when keys are unset.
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

        <p className="text-xs text-muted-foreground">
          Sample roster emails: brian@mlh.io (checked in), sam@student.edu (registered
          only), bot@spam.test (not registered).
        </p>
      </div>
    </div>
  );
}
