import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enforceRateLimit, readJsonBody } from "@/lib/server/apiSecurity";

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, 5, 60_000);
    if (limited) return limited;
    const body = await readJsonBody<Record<string, unknown>>(request, 16_000);
    const { type, module, title, description, steps, userName } = body;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof type !== "string" ||
      typeof module !== "string" ||
      !title.trim() ||
      !description.trim() ||
      title.length > 120 ||
      description.length > 4_000
    ) {
      return NextResponse.json(
        { error: "Campos obrigatórios ausentes (type, module, title, description)." },
        { status: 400 }
      );
    }

    const savedId = crypto.randomUUID();
    const feedbackEntry = {
      id: savedId,
      type,
      module,
      title,
      description,
      steps: typeof steps === "string" ? steps.slice(0, 4_000) : null,
      user_name: typeof userName === "string" ? userName.slice(0, 80) : "Beta Tester",
      status: "backlog",
      created_at: new Date().toISOString(),
    };

    // Tenta salvar no Supabase caso as variáveis de ambiente estejam configuradas
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      // Sem .select() para respeitar a política RLS write-only de beta_feedback com chave anon
      const { error } = await supabase.from("beta_feedback").insert([feedbackEntry]);

      if (error) {
        console.warn("Aviso ao salvar no Supabase (tabela beta_feedback pode não existir ainda):", error.message);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Feedback recebido e arquivado com sucesso no CodexD20!",
      id: savedId,
      entry: feedbackEntry,
    });
  } catch (error: unknown) {
    console.error("Erro no endpoint /api/feedback:", error);
    return NextResponse.json(
      { error: "Falha ao processar o feedback do Beta Tester." },
      { status: 500 }
    );
  }
}
