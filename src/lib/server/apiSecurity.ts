import "server-only";
import { createClient } from "@supabase/supabase-js";

type RateLimitEntry = { count: number; resetAt: number };

const rateLimits = new Map<string, RateLimitEntry>();

export async function authorizeApiRequest(request: Request): Promise<Response | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Preserve the existing offline mode when Supabase is intentionally absent.
  if (!supabaseUrl || !supabaseAnonKey || process.env.NEXT_PUBLIC_USE_MOCK_SUPABASE === "true") {
    return null;
  }

  // Em ambiente de desenvolvimento local (localhost), aceita o modo mock do cliente
  if (process.env.NODE_ENV === "development" && request.headers.get("x-codex-local-mock") === "1") {
    const reqHost = new URL(request.url).hostname;
    if (reqHost === "localhost" || reqHost === "127.0.0.1") {
      return null;
    }
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return Response.json({ error: "Autenticação necessária." }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return Response.json({ error: "Sessão inválida ou expirada." }, { status: 401 });
  }

  return null;
}

export function enforceRateLimit(
  request: Request,
  limit = 20,
  windowMs = 60_000,
): Response | null {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientId = forwardedFor?.split(",")[0]?.trim() || "local";
  const key = `${new URL(request.url).pathname}:${clientId}`;
  const now = Date.now();
  const current = rateLimits.get(key);

  if (!current || current.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (current.count >= limit) {
    return Response.json(
      { error: "Muitas solicitações. Aguarde um minuto e tente novamente." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((current.resetAt - now) / 1000)) } },
    );
  }

  current.count += 1;
  return null;
}

export async function readJsonBody<T>(
  request: Request,
  maxBytes = 32_000,
): Promise<T> {
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");

  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) {
    throw new Error("PAYLOAD_TOO_LARGE");
  }
  return JSON.parse(text) as T;
}

