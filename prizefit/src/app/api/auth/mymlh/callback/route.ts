import { NextResponse } from "next/server";

/**
 * Placeholder OAuth callback for MyMLH v4.
 * Wire token exchange once MYMLH_CLIENT_ID / MYMLH_CLIENT_SECRET are bound.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const configured = Boolean(
    process.env.MYMLH_CLIENT_ID?.trim() &&
      process.env.MYMLH_CLIENT_SECRET?.trim(),
  );

  if (error) {
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }

  if (!code) {
    return NextResponse.json({
      ok: false,
      configured,
      message:
        "Waiting for MyMLH OAuth code. Register redirect URI http://127.0.0.1:3457/api/auth/mymlh/callback",
    });
  }

  if (!configured) {
    return NextResponse.json({
      ok: false,
      message:
        "MYMLH_CLIENT_ID / MYMLH_CLIENT_SECRET not set yet — add them in App Secrets.",
    });
  }

  return NextResponse.json({
    ok: true,
    message:
      "Code received. Token exchange will be completed in the next MyMLH slice.",
    codePresent: true,
  });
}
