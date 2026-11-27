"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, MessageCircle } from "lucide-react";
import { getApiAuthHeaders } from "@/lib/supabase";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function DndChatbot({ characterContext }: { characterContext?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, error, isLoading]);

  const handleSubmit = async (e?: React.FormEvent, promptOverride?: string) => {
    if (e) e.preventDefault();
    
    const messageContent = promptOverride || input;
    if (!messageContent.trim() || isLoading) return;

    setError(null);
    setIsLoading(true);
    if (!promptOverride) {
      setInput("");
    }

    const userMessage: Message = {
      id: `user-${messages.length}`,
      role: "user",
      content: messageContent,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(await getApiAuthHeaders()),
        },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role,
            content: m.content,
          })),
          characterContext,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = errorText || "Erro ao conectar com o oráculo.";
        try {
          const errJson = JSON.parse(errorText) as { error?: string };
          errorMessage = errJson.error || errorMessage;
        } catch {}
        throw new Error(errorMessage);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        throw new Error("Stream de leitura não disponível.");
      }

      const assistantMessageId = `assistant-${updatedMessages.length}`;
      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: "assistant", content: "" },
      ]);

      const contentChunks: string[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        contentChunks.push(chunk);
        const accumulatedContent = contentChunks.join("");
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessageId ? { ...m, content: accumulatedContent } : m
          )
        );
      }
    } catch (err: unknown) {
      console.error("Chatbot Error:", err);
      setError(err instanceof Error ? err.message : "Ocorreu um erro inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "O que meu personagem pode fazer?",
    "Explique vantagem e desvantagem",
    "Como funciona descanso curto?",
    "Dicas de combate pro meu nível",
  ];

  return (
    <>
      {/* Botão Flutuante */}
      <button 
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-[0_0_25px_rgba(201,168,76,0.3)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all group cursor-pointer"
        style={{ background: "linear-gradient(135deg, #7c3aed, #c9a84c)" }}
        aria-label="Abrir chat do Sábio Códice"
      >
        {open ? <X className="w-6 h-6 text-white" /> : <MessageCircle className="w-6 h-6 text-white" />}
      </button>

      {/* Janela do Chat */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] h-[520px] max-h-[75vh] flex flex-col bg-[#0a0a14]/98 backdrop-blur-xl border border-[#c9a84c]/25 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] overflow-hidden"
          style={{ animation: "slideUp 0.2s ease-out" }}>
          
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[#c9a84c]/15" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(201,168,76,0.1))" }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-[#c9a84c] flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-heading font-bold text-white text-sm">Sábio Códice</h3>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest">IA + Oráculo local • D&D 5e</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Disponível" />
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && !error && (
              <div className="space-y-4 py-4 text-left">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600/20 to-[#c9a84c]/20 border border-purple-500/20 flex items-center justify-center mx-auto">
                    <Sparkles className="w-5 h-5 text-[#c9a84c]" />
                  </div>
                  <p className="text-sm text-gray-400 font-serif">Saudações, aventureiro!</p>
                  <p className="text-[11px] text-gray-600">Pergunte sobre regras, magias, combate ou seu personagem.</p>
                </div>
                {/* Sugestões rápidas */}
                <div className="space-y-1.5">
                  {suggestions.map((s, i) => (
                    <button 
                      key={i}
                      onClick={() => handleSubmit(undefined, s)}
                      className="w-full text-left px-3 py-2 rounded-lg border border-white/5 bg-white/[0.02] text-xs text-gray-400 hover:text-white hover:bg-white/5 hover:border-[#c9a84c]/30 transition-all cursor-pointer"
                    >
                       {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs text-left leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user' 
                    ? 'bg-gradient-to-br from-[#c9a84c] to-[#9c8033] text-black rounded-br-sm font-medium shadow-md' 
                    : 'bg-white/[0.06] text-gray-200 rounded-bl-sm border border-white/5 font-serif'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-white/[0.06] text-gray-400 rounded-bl-sm border border-white/5 flex gap-1.5 items-center">
                  <span className="w-1.5 h-1.5 bg-[#c9a84c] rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-[#c9a84c] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <span className="w-1.5 h-1.5 bg-[#c9a84c] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
              </div>
            )}

            {error && (
              <div className="flex justify-start text-left">
                <div className="max-w-[90%] rounded-2xl px-4 py-3 text-xs bg-red-950/40 text-red-400 rounded-bl-sm border border-red-500/30 space-y-1">
                  <p className="font-bold"> Erro de Conexão</p>
                  <p>{error}</p>
                </div>
              </div>
            )}
            
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={(e) => handleSubmit(e)} className="px-3 py-2.5 border-t border-[#c9a84c]/15 flex gap-2" style={{ background: "rgba(0,0,0,0.4)" }}>
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte ao Sábio..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#c9a84c]/50 transition-colors placeholder:text-gray-600"
            />
            <button type="submit" disabled={!input.trim() || isLoading} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              style={{ background: "linear-gradient(135deg, #9c8033, #c9a84c)" }}>
              <Send className="w-4 h-4 text-black ml-0.5" />
            </button>
          </form>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
