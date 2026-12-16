// Solana devnet (Best Use of Solana). Docs: https://solana.com/docs/rpc
// 1. badge: write a winner badge as a Memo on devnet, signed by the event's devnet key, so a hacker can show proof.
// 2. verify: read a badge back from its signature, for anyone checking a claim.
// 3. balance: show the devnet key's balance, with an airdrop when it runs dry.
// Edge cases: mainnet is refused, the memo has no names or emails (project and award ids only), no fee SOL gets a clear message.
// Builds and signs the transaction with Node's own ed25519, so it needs no packages.
const crypto = require("crypto");
const { call, need, text, ConnectorError } = require("./http");
const MEMO = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr", DEVNET = "https://api.devnet.solana.com";
const A = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function b58enc(buf) { let n = BigInt("0x" + (Buffer.from(buf).toString("hex") || "0")), s = ""; while (n > 0n) { s = A[Number(n % 58n)] + s; n /= 58n; } for (const b of buf) { if (b) break; s = "1" + s; } return s; }
function b58dec(str) { let n = 0n; for (const c of str) { const i = A.indexOf(c); if (i < 0) throw new ConnectorError("bad_input", "Not base58"); n = n * 58n + BigInt(i); } let hex = n.toString(16); if (hex.length % 2) hex = "0" + hex; const body = n ? Buffer.from(hex, "hex") : Buffer.alloc(0); let z = 0; while (str[z] === "1") z++; return Buffer.concat([Buffer.alloc(z), body]); }
function cu16(n) { const o = []; for (;;) { let b = n & 0x7f; n >>= 7; if (!n) { o.push(b); return Buffer.from(o); } o.push(b | 0x80); } }
function keypair(secretB58) {
  const raw = b58dec(secretB58); if (raw.length !== 64) throw new ConnectorError("bad_config", "SOLANA_DEVNET_SECRET must be a 64-byte base58 key");
  const key = crypto.createPrivateKey({ key: Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), raw.subarray(0, 32)]), format: "der", type: "pkcs8" });
  return { key, pub: raw.subarray(32) };
}
function memoTx(kp, blockhashB58, memo) {
  const msg = Buffer.concat([Buffer.from([1, 0, 1]), cu16(2), kp.pub, b58dec(MEMO), b58dec(blockhashB58), cu16(1), Buffer.from([1]), cu16(1), Buffer.from([0]), cu16(Buffer.byteLength(memo)), Buffer.from(memo)]);
  const sig = crypto.sign(null, msg, kp.key);
  return { msg, sig, wire: Buffer.concat([cu16(1), sig, msg]) };
}
function memoText(x) {
  const m = `ducky-badge v1 event=${text(x.eventId, 40, "eventId")} award=${text(x.awardId, 40, "awardId")} project=${text(x.projectId, 40, "projectId")}`;
  if (/@/.test(m)) throw new ConnectorError("bad_input", "No emails on chain");
  return m;
}
function rpcUrl(env) { const u = env.SOLANA_RPC || DEVNET; if (/mainnet/i.test(u)) throw new ConnectorError("bad_config", "Mainnet is refused. Use devnet."); return u; }
async function rpc(env, fetchFn, method, params) {
  const r = await call(fetchFn, rpcUrl(env), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json(); if (j.error) throw new ConnectorError(/insufficient|no record of a prior credit/i.test(j.error.message) ? "no_funds" : "rpc", j.error.message.slice(0, 160)); return j.result;
}
module.exports = {
  id: "solana", env: ["SOLANA_DEVNET_SECRET"], b58enc, b58dec, memoTx, memoText, keypair, MEMO,
  ops: {
    async badge(input, { env, fetch }) {
      need(env, ["SOLANA_DEVNET_SECRET"]);
      const kp = keypair(env.SOLANA_DEVNET_SECRET), memo = memoText(input);
      const { value } = await rpc(env, fetch, "getLatestBlockhash", [{ commitment: "confirmed" }]);
      const tx = memoTx(kp, value.blockhash, memo);
      const sig = await rpc(env, fetch, "sendTransaction", [tx.wire.toString("base64"), { encoding: "base64", preflightCommitment: "confirmed" }]);
      return { signature: sig, memo, cluster: "devnet", explorer: "https://explorer.solana.com/tx/" + sig + "?cluster=devnet" };
    },
    async verify(input, { env, fetch }) {
      const t = await rpc(env, fetch, "getTransaction", [text(input.signature, 100, "signature"), { encoding: "json", maxSupportedTransactionVersion: 0, commitment: "confirmed" }]);
      if (!t) return { found: false };
      const logs = (t.meta && t.meta.logMessages) || [], line = logs.find((l) => /ducky-badge v1/.test(l)) || "";
      return { found: true, ok: !t.meta.err, memo: (line.match(/ducky-badge v1[^"]*/) || [""])[0], slot: t.slot };
    },
    async balance(input, { env, fetch }) {
      need(env, ["SOLANA_DEVNET_SECRET"]);
      const pub = b58enc(keypair(env.SOLANA_DEVNET_SECRET).pub), r = await rpc(env, fetch, "getBalance", [pub]);
      const sol = r.value / 1e9; let airdrop = null;
      if (sol < 0.01 && input.airdrop) airdrop = await rpc(env, fetch, "requestAirdrop", [pub, 1e9]);
      return { address: pub, sol, low: sol < 0.01, airdrop };
    },
  },
};
