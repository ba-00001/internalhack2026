import { NextResponse } from "next/server";

/** Refuse cross-site state-changing requests when Sec-Fetch-Site is present. */
export function assertSameOriginMutation(request: Request): NextResponse | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return NextResponse.json(
      { error: "Cross-site write blocked" },
      { status: 403 },
    );
  }
  return null;
}
