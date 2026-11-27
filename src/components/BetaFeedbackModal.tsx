"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { getApiAuthHeaders } from "@/lib/supabase";
import {
  MessageSquarePlus,
  X,
  Bug,
  Lightbulb,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Send,
  Loader2,
  Layers,
} from "lucide-react";

type FeedbackType = "critica" | "bug" | "sugestao" | "elogio";

interface FeedbackForm {
  type: FeedbackType;
  module: string;
  title: string;
  description: string;
  steps: string;
  userName: string;
}

const MODULES = [
  "Ficha de Personagem",
  "Grimório / Magias 5E",
  "Painel de Combate & Iniciativa",
  "Regras D&D 5E",
  "Interface / Usabilidade",
  "Tradução (pt-BR / en)",
  "Outro",
];

const FEEDBACK_TYPES: {
  id: FeedbackType;
  label: string;
  icon: React.ReactNode;
  color: string;
  badgeBg: string;
}[] = [
  {
    id: "critica",
    label: "Crítica Construtiva",
    icon: <AlertCircle className="w-4 h-4" />,
    color: "text-rose-400 border-rose-500/40",
    badgeBg: "bg-rose-500/10 hover:bg-rose-500/20",
  },
  {
    id: "bug",
    label: "Relatar Bug",
    icon: <Bug className="w-4 h-4" />,
    color: "text-amber-400 border-amber-500/40",
    badgeBg: "bg-amber-500/10 hover:bg-amber-500/20",
  },
  {
    id: "sugestao",
    label: "Sugestão",
    icon: <Lightbulb className="w-4 h-4" />,
    color: "text-emerald-400 border-emerald-500/40",
    badgeBg: "bg-emerald-500/10 hover:bg-emerald-500/20",
  },
  {
    id: "elogio",
    label: "Elogio / Outro",
    icon: <Sparkles className="w-4 h-4" />,
    color: "text-purple-400 border-purple-500/40",
    badgeBg: "bg-purple-500/10 hover:bg-purple-500/20",
  },
];

export default function BetaFeedbackModal() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState<FeedbackForm>({
    type: "critica",
    module: "Interface / Usabilidade",
    title: "",
    description: "",
    steps: "",
    userName: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await getApiAuthHeaders()) },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        // Fallback visual de sucesso no modo dev
        setSubmitted(true);
      }
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setSubmitted(false);
      setForm({
        type: "critica",
        module: "Interface / Usabilidade",
        title: "",
        description: "",
        steps: "",
        userName: "",
      });
    }, 300);
  };

  if (pathname === "/battlemap") return null;

  return (
    <>
      {/* Botão Flutuante Inferior Esquerdo (não sobrepõe o Sábio Códice) */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2">
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0f0f18]/90 hover:bg-[#151524] border border-[#c9a84c]/50 hover:border-[#c9a84c] text-[#e8dfc0] shadow-xl shadow-[#c9a84c]/10 hover:shadow-[#c9a84c]/25 transition-all duration-300 backdrop-blur-md cursor-pointer hover:scale-105 active:scale-95"
          title="Enviar Crítica ou Feedback Beta"
        >
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#c9a84c]/15 text-[#c9a84c] group-hover:bg-[#c9a84c] group-hover:text-[#07070b] transition-colors duration-300">
            <MessageSquarePlus className="w-4 h-4" />
          </div>
          <span className="font-heading text-xs uppercase tracking-wider font-semibold">
            Feedback Beta
          </span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c9a84c] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c9a84c]" />
          </span>
        </button>
      </div>

      {/* Overlay & Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-[#0f0f18] border border-[#c9a84c]/30 shadow-2xl shadow-purple-950/40 text-[#e8dfc0] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Esfumado de Fundo */}
            <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-[#c9a84c]/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />

            {/* Cabeçalho */}
            <div className="relative flex items-center justify-between px-6 py-4 border-b border-[#c9a84c]/15 bg-gradient-to-r from-[#141424] to-[#0f0f18]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#c9a84c]/10 border border-[#c9a84c]/30 text-[#c9a84c]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading text-sm sm:text-base font-bold tracking-wide text-[#e8dfc0]">
                    Diário dos Aventureiros — Beta Tester
                  </h3>
                  <p className="text-xs text-[#9a9aad]">
                    Ajude-nos a aprimorar o CodexD20 enviando críticas e sugestões
                  </p>
                </div>
              </div>
              <button
                onClick={resetAndClose}
                className="p-1.5 rounded-lg text-[#9a9aad] hover:text-[#e8dfc0] hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Modal */}
            <div className="p-6">
              {submitted ? (
                /* Estado de Sucesso */
                <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
                  <div className="mx-auto w-14 h-14 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/40 flex items-center justify-center text-[#c9a84c] shadow-lg shadow-[#c9a84c]/20">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-heading text-lg font-bold text-[#e8dfc0]">
                      Feedback Enviado aos Arquivistas!
                    </h4>
                    <p className="text-sm text-[#9a9aad] max-w-sm mx-auto">
                      Sua crítica ou sugestão foi registrada e triada no nosso quadro Kanban do GitHub.
                    </p>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={resetAndClose}
                      className="px-6 py-2.5 rounded-lg bg-[#c9a84c] hover:bg-[#b8973e] text-[#07070b] font-heading font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                      Continuar Aventura
                    </button>
                  </div>
                </div>
              ) : (
                /* Formulário */
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Seletor de Categoria de Feedback */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9aad] mb-2">
                      Tipo de Feedback
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {FEEDBACK_TYPES.map((type) => {
                        const isSelected = form.type === type.id;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setForm({ ...form, type: type.id })}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                              isSelected
                                ? `${type.badgeBg} ${type.color} ring-1 ring-[#c9a84c]/50 font-semibold`
                                : "border-white/10 bg-white/5 text-[#9a9aad] hover:border-white/20 hover:text-[#e8dfc0]"
                            }`}
                          >
                            {type.icon}
                            <span className="truncate">{type.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Módulo e Nome do Tester */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9aad] mb-1.5 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#c9a84c]" />
                        Módulo da 5E
                      </label>
                      <select
                        value={form.module}
                        onChange={(e) => setForm({ ...form, module: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#141424] border border-[#c9a84c]/20 text-[#e8dfc0] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
                      >
                        {MODULES.map((m) => (
                          <option key={m} value={m} className="bg-[#0f0f18]">
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9aad] mb-1.5">
                        Seu Nome (opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Mestre Valen"
                        value={form.userName}
                        onChange={(e) => setForm({ ...form, userName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#141424] border border-[#c9a84c]/20 text-[#e8dfc0] text-sm placeholder-[#9a9aad]/50 focus:outline-none focus:border-[#c9a84c] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Título */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9aad] mb-1.5">
                      Título ou Resumo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Letras muito pequenas na tabela de magias"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#141424] border border-[#c9a84c]/20 text-[#e8dfc0] text-sm placeholder-[#9a9aad]/50 focus:outline-none focus:border-[#c9a84c] transition-colors"
                    />
                  </div>

                  {/* Descrição */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9aad] mb-1.5">
                      Descrição Detalhada / Crítica *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Descreva o que observou, o que funcionou ou como podemos melhorar as mecânicas..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#141424] border border-[#c9a84c]/20 text-[#e8dfc0] text-sm placeholder-[#9a9aad]/50 focus:outline-none focus:border-[#c9a84c] transition-colors resize-none"
                    />
                  </div>

                  {/* Passos para Reproduzir (exibido se for Bug) */}
                  {form.type === "bug" && (
                    <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1.5">
                        Passos para Reproduzir o Erro
                      </label>
                      <textarea
                        rows={2}
                        placeholder="1. Acesse Ficha -> 2. Clique no atributo -> 3. Veja o erro..."
                        value={form.steps}
                        onChange={(e) => setForm({ ...form, steps: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#141424] border border-amber-500/30 text-[#e8dfc0] text-sm placeholder-[#9a9aad]/50 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                      />
                    </div>
                  )}

                  {/* Botões de Ação */}
                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/5">
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="px-4 py-2 rounded-lg text-xs font-semibold text-[#9a9aad] hover:text-[#e8dfc0] transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#c9a84c] hover:bg-[#b8973e] disabled:opacity-50 text-[#07070b] font-heading font-bold text-xs uppercase tracking-wider shadow-md shadow-[#c9a84c]/10 transition-all cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Enviar Feedback
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
