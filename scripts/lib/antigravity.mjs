/**
 * Antigravity / Google Code Assist client — zero dependencies, Node 18+.
 *
 * Antigravity authenticates with its own OAuth client and talks to the Code
 * Assist backend (`cloudcode-pa.googleapis.com/v1internal`). That backend gates
 * the newer model routes behind an `antigravity` User-Agent, and wraps both the
 * request and the response in an envelope:
 *
 *   request:  { model, project, request: <GenerateContentRequest>, userAgent, requestId }
 *   response: { response: <GenerateContentResponse> }
 *
 * Which models you can call is a property of the signed-in Google account's
 * Code Assist subscription — a paid tier simply returns a larger catalogue from
 * :fetchAvailableModels. There is no tier flag to send.
 */

import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdir, chmod } from "node:fs/promises";
import { homedir } from "node:os";
import { join, dirname } from "node:path";

// Antigravity's public installed-app OAuth client. Not a secret — it ships in
// the CLI binary, and refresh tokens must be minted for this client id to
// validate against the Code Assist backend.
const CLIENT_ID =
  "1071006060591-tmhssin2h21lcre235vtolojh4g403ep.apps.googleusercontent.com";
const CLIENT_SECRET = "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";

const SCOPES = [
  "https://www.googleapis.com/auth/cloud-platform",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "openid",
];

const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

// The OAuth client is a Google "desktop" client, so it only accepts loopback
// redirect URIs. The port is fixed because it must match what's registered.
const REDIRECT_PORT = 8765;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}`;

// Daily by default — the prod host shares an OAuth-client-scoped rate-limit
// bucket that's regularly saturated, while the daily build runs on a separate
// pool with the same models + a stronger per-minute budget. Set
// HTML_DESIGN_CODE_ASSIST_HOST=https://cloudcode-pa.googleapis.com to opt back
// into prod if you hit model-coverage differences on daily.
const HOST =
  process.env.HTML_DESIGN_CODE_ASSIST_HOST ||
  "https://daily-cloudcode-pa.googleapis.com";
const BASE = `${HOST}/v1internal`;

// A bare or auth-only request 404s on the newer model routes — the User-Agent is
// what unlocks them. Deliberately unversioned: a versioned UA like
// "antigravity/1.15.8" gets rejected with "This version of Antigravity is no
// longer supported" on the streaming route, and an unversioned one has no
// version to gate against, so it survives future minimum-version bumps.
const AG_HEADERS = {
  "User-Agent": "antigravity",
  "X-Goog-Api-Client": "google-cloud-sdk vscode_cloudshelleditor/0.1",
  "Client-Metadata":
    '{"ideType":"ANTIGRAVITY","platform":"WINDOWS_AMD64","pluginType":"GEMINI"}',
};

const CONFIG_PATH = join(homedir(), ".html-design", "config.json");

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export async function readConfig() {
  try {
    return JSON.parse(await readFile(CONFIG_PATH, "utf8"));
  } catch {
    return {};
  }
}

export async function writeConfig(patch) {
  const current = await readConfig();
  const next = { ...current, ...patch };
  await mkdir(dirname(CONFIG_PATH), { recursive: true });
  await writeFile(CONFIG_PATH, JSON.stringify(next, null, 2), "utf8");
  // Best-effort: no-op on Windows, but matters on POSIX since this holds a
  // long-lived refresh token.
  try {
    await chmod(CONFIG_PATH, 0o600);
  } catch {}
  return next;
}

export { CONFIG_PATH };

// ---------------------------------------------------------------------------
// OAuth (PKCE loopback)
// ---------------------------------------------------------------------------

const b64url = (buf) => buf.toString("base64url");

function openBrowser(url) {
  // On Windows, do NOT route through `cmd /c start`: cmd treats `&` as a command
  // separator, so an OAuth URL gets truncated at the first query separator and
  // Google rejects it with "Required parameter is missing: response_type".
  // rundll32 receives the URL as a single argv entry via CreateProcess, which
  // has no such metacharacter.
  const cmd =
    process.platform === "win32"
      ? ["rundll32", ["url.dll,FileProtocolHandler", url]]
      : process.platform === "darwin"
        ? ["open", [url]]
        : ["xdg-open", [url]];
  try {
    spawn(cmd[0], cmd[1], { stdio: "ignore", detached: true }).unref();
  } catch {
    // Non-fatal — the caller prints the URL as a fallback.
  }
}

/**
 * Runs the full loopback OAuth flow and returns a refresh token.
 *
 * Unlike a hosted web app (which can't bind localhost and has to ask the user
 * to paste the code back), a CLI can listen on the redirect URI directly, so
 * the code never has to be handled manually.
 */
export async function login({ timeoutMs = 5 * 60_000 } = {}) {
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  const state = b64url(randomBytes(24));

  const url = new URL(AUTH_ENDPOINT);
  url.searchParams.set("client_id", CLIENT_ID);
  url.searchParams.set("redirect_uri", REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES.join(" "));
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("access_type", "offline");
  // Without this Google may skip issuing a refresh token on repeat logins.
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("state", state);

  const code = await new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      const got = new URL(req.url, REDIRECT_URI);
      const respond = (msg) => {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          `<!doctype html><meta charset=utf-8><body style="font:15px system-ui;padding:3rem;color:#18181b">${msg}</body>`,
        );
      };

      if (got.pathname !== "/") {
        res.writeHead(404).end();
        return;
      }
      const err = got.searchParams.get("error");
      const returnedState = got.searchParams.get("state");
      const returnedCode = got.searchParams.get("code");

      if (err) {
        respond(`<b>Sign-in failed:</b> ${err}. You can close this tab.`);
        cleanup();
        reject(new Error(`Authorization denied: ${err}`));
        return;
      }
      // Guards against a cross-site request landing on the loopback port.
      if (returnedState !== state) {
        respond("<b>Sign-in failed:</b> state mismatch. You can close this tab.");
        cleanup();
        reject(new Error("OAuth state mismatch — possible CSRF, aborting."));
        return;
      }
      if (!returnedCode) {
        respond("<b>Sign-in failed:</b> no code returned. You can close this tab.");
        cleanup();
        reject(new Error("No authorization code in redirect."));
        return;
      }
      respond("<b>Signed in.</b> You can close this tab and return to the terminal.");
      cleanup();
      resolve(returnedCode);
    });

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out waiting for sign-in."));
    }, timeoutMs);

    function cleanup() {
      clearTimeout(timer);
      server.close();
    }

    server.once("error", (e) => {
      clearTimeout(timer);
      reject(
        e.code === "EADDRINUSE"
          ? new Error(
              `Port ${REDIRECT_PORT} is in use. Close whatever is using it — the OAuth client only accepts this exact port.`,
            )
          : e,
      );
    });

    server.listen(REDIRECT_PORT, "127.0.0.1", () => {
      console.log("Opening your browser to sign in with Google…");
      console.log(`If it doesn't open, visit:\n\n${url}\n`);
      openBrowser(url.toString());
    });
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: REDIRECT_URI,
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.refresh_token) {
    throw new Error(
      json.error_description || json.error || "Token exchange failed.",
    );
  }
  return json.refresh_token;
}

// ---------------------------------------------------------------------------
// Tokens + project
// ---------------------------------------------------------------------------

async function refreshAccessToken(refreshToken) {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Token refresh failed (${res.status}). Run 'node scripts/auth.mjs' to sign in again.\n${body.slice(0, 200)}`,
    );
  }
  const json = await res.json();
  return { accessToken: json.access_token, expiresIn: json.expires_in };
}

/** Returns a valid access token, reusing the cached one until it nears expiry. */
export async function getAccessToken() {
  const cfg = await readConfig();
  if (!cfg.refreshToken) {
    throw new Error("Not signed in. Run: node scripts/auth.mjs");
  }
  // Refresh a minute early so a token can't expire mid-request.
  if (cfg.accessToken && cfg.accessTokenExpiresAt > Date.now() + 60_000) {
    return cfg.accessToken;
  }
  const { accessToken, expiresIn } = await refreshAccessToken(cfg.refreshToken);
  await writeConfig({
    accessToken,
    accessTokenExpiresAt: Date.now() + expiresIn * 1000,
  });
  return accessToken;
}

async function callCodeAssist(method, accessToken, body) {
  const res = await fetch(`${BASE}:${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...AG_HEADERS,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return res.json();
}

/** Resolves and caches the Code Assist project id for the account. */
export async function getProject(accessToken) {
  const cfg = await readConfig();
  if (cfg.project) return cfg.project;
  const json = await callCodeAssist("loadCodeAssist", accessToken, {
    metadata: { pluginType: "GEMINI" },
  });
  const project = json.cloudaicompanionProject;
  if (project) await writeConfig({ project });
  return project;
}

// ---------------------------------------------------------------------------
// Model catalogue
// ---------------------------------------------------------------------------

// Internal/placeholder routes that aren't usable chat models.
const HIDDEN_RE = /^(tab_|chat_)/;

// Listed by the catalogue but rejected when called directly (internal aliases
// that 400 INVALID_ARGUMENT). gemini-pro-agent is the callable Pro (High)
// equivalent, so hiding this loses nothing.
const NON_CALLABLE = new Set(["gemini-3.1-pro-high"]);

/**
 * Preference order for auto-selection. Lower is better.
 *
 * gemini-3.1-pro-low leads because it's the strongest model that works without
 * an explicit thinkingConfig — the -high thinking variants need one — and
 * because aura.build labels gemini-3.1-pro "Best For UI" in its own picker.
 */
function rank(id) {
  if (id === "gemini-3.1-pro-low") return 0;
  if (id === "gemini-pro-agent") return 1; // callable "Pro (High)"
  if (/^gemini-3\.6/.test(id)) return 2;
  if (/^gemini-3\.1-pro/.test(id)) return 3;
  if (/^gemini-3\.5/.test(id)) return 4;
  if (/^gemini-3-flash/.test(id)) return 5;
  if (/^gemini-3\.1/.test(id)) return 6;
  if (/^gemini-3/.test(id)) return 7;
  if (/^gemini-2\.5/.test(id)) return 8;
  if (/^claude/.test(id)) return 9;
  if (/^gpt/.test(id)) return 10;
  return 11;
}

/**
 * Lists the models this account can actually call, best-for-UI first.
 * A paid Code Assist tier simply yields a longer list.
 */
export async function listModels() {
  const accessToken = await getAccessToken();
  const json = await callCodeAssist("fetchAvailableModels", accessToken, {});
  const models = json.models ?? {};

  return Object.entries(models)
    .filter(
      ([id, info]) =>
        !HIDDEN_RE.test(id) && !info.isInternal && !NON_CALLABLE.has(id),
    )
    .map(([id, info]) => ({
      id,
      displayName: info.displayName || id,
      // Fraction of quota left, when the backend reports it.
      quota: info.quotaInfo?.remainingFraction,
    }))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}

/** Picks the highest-ranked model the account has, preferring `preferred`. */
export async function resolveModel(preferred) {
  const models = await listModels();
  if (!models.length) {
    throw new Error("No callable models returned for this account.");
  }
  if (preferred) {
    const exact = models.find((m) => m.id === preferred);
    if (exact) return exact.id;
    const partial = models.find((m) => m.id.includes(preferred));
    if (partial) return partial.id;
    throw new Error(
      `Model "${preferred}" not available. Run 'node scripts/models.mjs' to see options.`,
    );
  }
  return models[0].id;
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

let counter = 0;

/**
 * Calls streamGenerateContent through the Code Assist envelope and reassembles
 * the SSE event stream back into a single text block. `systemInstruction` is
 * a first-class field of the Gemini request, which is what makes this a clean
 * fit for a fixed design instruction.
 *
 * Streaming is preferred over the unary :generateContent route because they
 * run against separate per-OAuth-client rate-limit buckets, and the unary one
 * is routinely saturated on the public Antigravity client.
 */
export async function generate({
  model,
  systemInstruction,
  parts,
  temperature = 1,
  signal,
}) {
  const accessToken = await getAccessToken();
  const project = await getProject(accessToken);

  const res = await fetch(`${BASE}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...AG_HEADERS,
    },
    signal,
    body: JSON.stringify({
      model,
      project,
      request: {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts }],
        generationConfig: { temperature },
      },
      userAgent: "antigravity",
      requestId: `html-design-${++counter}-${process.pid}`,
    }),
  });

  // The server returns errors as JSON (not SSE) even on the stream endpoint.
  // Surface those as the same message shape as before so the CLI's catch
  // block doesn't need to change.
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `generateContent failed (${res.status}): ${text.slice(0, 400)}`,
    );
  }
  const ct = (res.headers.get("content-type") || "").split(";")[0].trim();
  if (ct !== "text/event-stream") {
    // Daily sometimes buffers the whole response when the reply is tiny —
    // treat it as a regular envelope and unwrap the same way.
    const json = await res.json();
    return unwrapText(json);
  }

  const finalText = await readSseText(res.body);
  if (!finalText) {
    throw new Error("Model returned no text.");
  }
  return finalText;
}

/** Walks an SSE byte stream and concatenates every non-empty text part. */
async function readSseText(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buf = "";
  let out = "";
  let finishReason = null;

  const flushEvent = (event) => {
    for (const line of event.split("\n")) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      let chunk;
      try {
        chunk = JSON.parse(payload);
      } catch {
        continue;
      }
      const inner = chunk.response ?? chunk;
      const candidate = inner.candidates?.[0];
      if (!candidate) continue;
      const parts = candidate.content?.parts ?? [];
      for (const p of parts) {
        if (p.text) out += p.text;
      }
      if (candidate.finishReason) finishReason = candidate.finishReason;
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      // Some servers don't terminate the final event with a blank line, so
      // any residue in `buf` is the tail of the last event.
      if (buf.trim()) flushEvent(buf);
      break;
    }
    buf += decoder.decode(value, { stream: true });

    // Events are separated by a blank line. Split on \n\n so a partial chunk
    // can be re-buffered on the next read.
    let sep;
    while ((sep = buf.indexOf("\n\n")) !== -1) {
      const event = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      flushEvent(event);
    }
  }

  if (!out && finishReason) {
    throw new Error(`Model returned no text (finishReason: ${finishReason}).`);
  }
  return out;
}

/** Mirror of the unary parser — used when the daily host buffers as JSON. */
function unwrapText(json) {
  const inner = json.response ?? json;
  const candidate = inner.candidates?.[0];
  const text = (candidate?.content?.parts ?? [])
    .map((p) => p.text || "")
    .join("");
  if (!text) {
    const reason = candidate?.finishReason;
    throw new Error(
      reason
        ? `Model returned no text (finishReason: ${reason}).`
        : "Model returned no text.",
    );
  }
  return text;
}
