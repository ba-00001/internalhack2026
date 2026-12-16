// ElevenLabs (Best Use of ElevenLabs). Docs: https://elevenlabs.io/docs/api-reference/text-to-speech/convert
// 1. speak: read a Ducky answer aloud.
// 2. announce: turn an agenda change into a spoken venue announcement.
// Edge cases: long text is cut at a sentence, empty text is refused, quota errors fall back to the browser voice.
const { call, need, text } = require("./http");
const VOICE = "JBFqnCBsd6RMkjVDRZzb";
function sentence(t, max) { if (t.length <= max) return t; const cut = t.slice(0, max), i = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? ")); return i > 40 ? cut.slice(0, i + 1) : cut; }
async function tts(env, fetchFn, t) {
  need(env, ["ELEVENLABS_API_KEY"]);
  const voice = env.ELEVENLABS_VOICE_ID || VOICE, say = sentence(text(t, 2000), 600);
  const r = await call(fetchFn, `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`,
    { method: "POST", headers: { "content-type": "application/json", "xi-api-key": env.ELEVENLABS_API_KEY, accept: "audio/mpeg" }, body: JSON.stringify({ text: say, model_id: "eleven_flash_v2_5" }) }, 20000);
  const buf = Buffer.from(await r.arrayBuffer());
  return { text: say, audio: "data:audio/mpeg;base64," + buf.toString("base64") };
}
const announcement = (x) => `Attention hackers. ${text(x.title, 120, "title")} ${x.cancelled ? "is cancelled" : "has moved"}${x.cancelled ? "" : (x.room ? " to " + x.room : "") + (x.at ? " at " + x.at : "")}. ${x.note || ""}`.trim();
module.exports = {
  id: "elevenlabs", env: ["ELEVENLABS_API_KEY"], announcement, sentence,
  ops: {
    speak: (input, ctx) => tts(ctx.env, ctx.fetch, input.text),
    announce: (input, ctx) => tts(ctx.env, ctx.fetch, announcement(input)),
  },
};
