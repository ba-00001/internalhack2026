import { NextResponse } from "next/server";
import { getRuntimeMode, runtimeLabel, hasCloudPartner } from "@/lib/runtime";
import { ensureSeed } from "@/lib/seed";

export async function GET() {
  await ensureSeed();
  return NextResponse.json({
    ok: true,
    mode: getRuntimeMode(),
    label: runtimeLabel(),
    partners: {
      gemini: hasCloudPartner("gemini"),
      digitalocean: hasCloudPartner("digitalocean"),
      presage: hasCloudPartner("presage"),
      cloudflare: hasCloudPartner("cloudflare"),
      mymlh: hasCloudPartner("mymlh"),
    },
  });
}
