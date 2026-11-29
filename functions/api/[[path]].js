const VERSION = "1.6.34";
const ZING_URL = "https://zingmp3.vn";
const SECRET_KEY = "2aa2d1c561e809b267f3638c4a307aab";
const API_KEY = "88265e23d4284f25963e6eedac8fbfa3";
const VIETNAM_IP = "113.161.72.15";
const UPSTREAM_API = "https://api-zingmp3.vercel.app";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

let cachedCookie = "";
let cookieExpiry = 0;

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getHash256(str) {
  const data = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return toHex(hashBuffer);
}

async function getHmac512(str, key) {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(str));
  return toHex(sigBuffer);
}

async function hashParam(pathStr, id, ctime) {
  const sha256 = await getHash256(`ctime=${ctime}id=${id}version=${VERSION}`);
  return getHmac512(pathStr + sha256, SECRET_KEY);
}

function extractCookies(headers) {
  if (typeof headers.getSetCookie === "function") {
    const list = headers.getSetCookie();
    if (list && list.length > 0) {
      return list.map((c) => c.split(";")[0].trim()).join("; ");
    }
  }
  const raw = headers.get("set-cookie");
  if (!raw) return "";
  return raw
    .split(/,(?=\s*[^;,\s]+=)/)
    .map((c) => c.split(";")[0].trim())
    .join("; ");
}

async function getCookie(forceRefresh = false) {
  if (!forceRefresh && cachedCookie && Date.now() < cookieExpiry) {
    return cachedCookie;
  }
  try {
    const res = await fetch(ZING_URL, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "vi,en;q=0.9",
        Referer: "https://zingmp3.vn/",
        "X-Forwarded-For": VIETNAM_IP,
        "X-Real-IP": VIETNAM_IP,
        "Client-IP": VIETNAM_IP,
      },
    });
    const cookies = extractCookies(res.headers);
    if (cookies) {
      cachedCookie = cookies;
      cookieExpiry = Date.now() + 1000 * 60 * 30;
      return cachedCookie;
    }
  } catch (err) {
    console.error("ZingMP3 Cookie fetch error:", err?.message || err);
  }
  return cachedCookie || "";
}

async function getStreamData(songId) {
  let cookie = await getCookie();
  const ctime = String(Math.floor(Date.now() / 1000));
  const reqPath = "/api/v2/song/get/streaming";
  const sig = await hashParam(reqPath, songId, ctime);

  const buildUrl = () => {
    const u = new URL(`${ZING_URL}${reqPath}`);
    u.searchParams.set("id", songId);
    u.searchParams.set("ctime", ctime);
    u.searchParams.set("version", VERSION);
    u.searchParams.set("apiKey", API_KEY);
    u.searchParams.set("sig", sig);
    return u.toString();
  };

  const buildHeaders = (c) => ({
    Cookie: c,
    "User-Agent": USER_AGENT,
    Referer: "https://zingmp3.vn/",
    "X-Forwarded-For": VIETNAM_IP,
    "X-Real-IP": VIETNAM_IP,
    "Client-IP": VIETNAM_IP,
  });

  let res = await fetch(buildUrl(), { headers: buildHeaders(cookie) });
  let data = await res.json();

  if (data?.err === -201 || !data?.data?.["128"]) {
    cookie = await getCookie(true);
    res = await fetch(buildUrl(), { headers: buildHeaders(cookie) });
    data = await res.json();
  }

  return data;
}

async function handleStream(url) {
  let id = url.searchParams.get("id");
  if (!id) {
    const match = url.pathname.match(/^\/api\/stream\/([^/]+)$/);
    if (match) {
      id = decodeURIComponent(match[1]);
    }
  }
  if (id && id.endsWith(".mp3")) {
    id = id.slice(0, -4);
  }
  if (!id) {
    return new Response(JSON.stringify({ error: "Missing song id" }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  try {
    const songData = await getStreamData(String(id));
    const streamUrl = songData?.data?.["128"];

    if (!streamUrl || streamUrl === "VIP") {
      return new Response(
        JSON.stringify({
          error: "Bài hát VIP hoặc không có link stream",
          data: songData,
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: streamUrl,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err?.message || "Stream error" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}

export async function onRequest(context) {
  const { request } = context;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  const url = new URL(request.url);

  // 1. Handle /api/stream and /api/stream/:id(.mp3)
  if (url.pathname === "/api/stream" || url.pathname.startsWith("/api/stream/")) {
    return handleStream(url);
  }

  // 2. Proxy all other /api/* endpoints to api-zingmp3.vercel.app
  const targetUrl = `${UPSTREAM_API}${url.pathname}${url.search}`;
  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: {
        Origin: "http://localhost:3000",
        Referer: "http://localhost:3000",
        Accept: "application/json, text/plain, */*",
        "User-Agent": USER_AGENT,
      },
    });

    const respHeaders = new Headers(upstream.headers);
    respHeaders.set("Access-Control-Allow-Origin", "*");
    respHeaders.delete("content-encoding");
    respHeaders.delete("content-length");

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: respHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Upstream API error", message: err?.message }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}
