export type RuntimeMode = "local" | "cloud";

export function getRuntimeMode(): RuntimeMode {
  const explicit = process.env.RUNTIME_MODE?.trim().toLowerCase();
  if (explicit === "local" || explicit === "cloud") return explicit;
  if (process.env.DATABASE_URL?.trim() || process.env.CURSOR_APP_ID?.trim()) {
    return "cloud";
  }
  return "local";
}

export function runtimeLabel(): string {
  const mode = getRuntimeMode();
  const storage = process.env.DATABASE_URL?.trim()
    ? "Postgres"
    : "PGlite (local)";
  const decisions = process.env.GEMINI_API_KEY?.trim()
    ? "Gemini Decision 1"
    : process.env.DO_MODEL_ACCESS_KEY?.trim()
      ? "Jev via DigitalOcean"
      : "Local heuristic decisions";
  return `${mode} · ${storage} · ${decisions}`;
}

export function hasCloudPartner(name: string): boolean {
  switch (name) {
    case "gemini":
      return Boolean(process.env.GEMINI_API_KEY?.trim());
    case "digitalocean":
      return Boolean(process.env.DO_MODEL_ACCESS_KEY?.trim());
    case "presage":
      return Boolean(process.env.PRESAGE_API_KEY?.trim());
    case "cloudflare":
      return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID?.trim());
    case "mymlh":
      return Boolean(
        process.env.MYMLH_CLIENT_ID?.trim() &&
          process.env.MYMLH_CLIENT_SECRET?.trim(),
      );
    default:
      return false;
  }
}
