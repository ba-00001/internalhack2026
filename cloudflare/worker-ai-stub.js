/**
 * Minimal Workers AI stub for Best Use of Cloudflare evidence.
 * Deploy with Wrangler when account credentials are available.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "seasonal-ohq-edge",
        workers_ai: Boolean(env.AI),
      });
    }

    if (url.pathname === "/ai/summarize" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (env.AI) {
        const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
          messages: [
            {
              role: "system",
              content:
                "Summarize a hackathon project for organizers in two sentences.",
            },
            {
              role: "user",
              content: String(body.text || "Seasonal OHQ pilot"),
            },
          ],
        });
        return Response.json({ provider: "workers-ai", result });
      }
      return Response.json({
        provider: "local-stub",
        result: {
          response:
            "Seasonal OHQ clarifies draft vs submitted and gates spam with Presage + Decisions.",
        },
      });
    }

    return new Response("Seasonal OHQ Cloudflare edge", { status: 200 });
  },
};
