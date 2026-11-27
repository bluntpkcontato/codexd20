import { NextResponse } from "next/server";
import { enforceRateLimit } from "../../../../lib/server/apiSecurity";

export async function POST(req: Request) {
  const rateLimited = enforceRateLimit(req, 15, 60_000);
  if (rateLimited) {
    return rateLimited;
  }

  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { allowed: false, error: "Informe um e-mail válido." },
        { status: 400 }
      );
    }

    const rawAllowlist =
      process.env.ALLOWED_EMAILS || process.env.NEXT_PUBLIC_ALLOWED_EMAILS || "";
    const allowedEmails = rawAllowlist
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (allowedEmails.length > 0 && !allowedEmails.includes(email)) {
      return NextResponse.json(
        {
          allowed: false,
          error: "Acesso restrito. Seu e-mail não possui um convite ativo para o Códice.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ allowed: true });
  } catch {
    return NextResponse.json(
      { allowed: false, error: "Falha ao validar convite de acesso." },
      { status: 400 }
    );
  }
}
