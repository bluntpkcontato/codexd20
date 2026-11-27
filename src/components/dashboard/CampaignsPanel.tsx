/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Plus, LogIn, Copy, Check, Map, MessageSquare, Crown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { GrimoireCard, GrimoireButton } from "@/components/ui/grimoire";

interface CampaignRecord {
  id: string;
  name: string;
  description?: string;
  invite_code: string;
  master_id: string;
  created_at?: string;
}

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const randomBytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  }
  return Array.from(randomBytes, (b) => chars[b % chars.length]).join("");
}

export function CampaignsPanel() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"idle" | "create" | "join">("idle");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCampaigns = useCallback(async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      const uid = authData?.user?.id;
      if (!uid) {
        setLoading(false);
        return;
      }
      setUserId(uid);

      const { data: memberships } = await supabase
        .from("campaign_members")
        .select("*")
        .eq("user_id", uid);

      const memberIds = (memberships || []).map((m: any) => m.campaign_id);
      const { data: owned } = await supabase
        .from("campaigns")
        .select("*")
        .eq("master_id", uid);

      let joinedCampaigns: CampaignRecord[] = [];
      if (memberIds.length > 0) {
        const { data: joined } = await supabase
          .from("campaigns")
          .select("*")
          .in("id", memberIds);
        joinedCampaigns = joined || [];
      }

      const mapById = new globalThis.Map<string, CampaignRecord>();
      [...(owned || []), ...joinedCampaigns].forEach((c: CampaignRecord) => {
        if (c?.id) mapById.set(c.id, c);
      });
      setCampaigns(Array.from(mapById.values()));
    } catch (err) {
      console.error("Erro ao carregar campanhas:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCampaigns();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCampaigns]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !userId || submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const inviteCode = generateInviteCode();
      const { data: created, error } = await supabase
        .from("campaigns")
        .insert([
          {
            name: newName.trim(),
            description: newDesc.trim() || "Mesa ativa no Códice D20.",
            invite_code: inviteCode,
            master_id: userId,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      if (created?.id) {
        await supabase.from("campaign_members").insert([
          {
            campaign_id: created.id,
            user_id: userId,
            role: "master",
          },
        ]);
        await supabase.from("campaign_treasury").upsert(
          { campaign_id: created.id, gold: 0, silver: 0, copper: 0, platinum: 0, electrum: 0, items: [] },
          { onConflict: "campaign_id" }
        );
        await supabase.from("campaign_notes").upsert(
          { campaign_id: created.id, title: "Crônicas da Sessão", content: "", updated_by: userId },
          { onConflict: "campaign_id" }
        );
      }

      setNewName("");
      setNewDesc("");
      setMode("idle");
      await loadCampaigns();
      if (created?.id) {
        router.push(`/campaigns/${created.id}`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Não foi possível criar a campanha.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const { data: joinedCampaignId, error } = await supabase.rpc("join_campaign_by_code", {
        p_invite_code: joinCode.trim().toUpperCase(),
        p_character_id: null,
      });

      if (error || !joinedCampaignId) {
        throw new Error(error?.message || "Código de convite inválido.");
      }

      setJoinCode("");
      setMode("idle");
      await loadCampaigns();
      router.push(`/campaigns/${joinedCampaignId}`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Código de convite não encontrado.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-heading font-bold text-primary/70 uppercase tracking-widest flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-primary" /> Campanhas Online
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setMode(mode === "create" ? "idle" : "create");
            }}
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Criar
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setMode(mode === "join" ? "idle" : "join");
            }}
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-border bg-surface text-text-secondary hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
          >
            <LogIn className="h-3 w-3" /> Entrar
          </button>
        </div>
      </div>

      {mode === "create" && (
        <GrimoireCard className="p-4 space-y-3 border-primary/30 bg-surface/70">
          <form onSubmit={handleCreateCampaign} className="space-y-2.5">
            <p className="text-[10px] font-heading font-bold uppercase tracking-wider text-primary">
              Fundar Nova Mesa
            </p>
            <input
              type="text"
              required
              placeholder="Nome da Campanha (ex: A Maldição de Strahd)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="input-codex py-2 px-3 text-xs w-full"
            />
            <input
              type="text"
              placeholder="Descrição breve da aventura (opcional)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="input-codex py-2 px-3 text-xs w-full"
            />
            {errorMsg && <p className="text-[10px] text-red-400 font-bold">{errorMsg}</p>}
            <div className="flex gap-2 justify-end">
              <GrimoireButton type="button" variant="ghost" size="sm" onClick={() => setMode("idle")}>
                Cancelar
              </GrimoireButton>
              <GrimoireButton type="submit" variant="primary" size="sm" disabled={submitting}>
                {submitting ? "Criando..." : "Abrir Mesa"}
              </GrimoireButton>
            </div>
          </form>
        </GrimoireCard>
      )}

      {mode === "join" && (
        <GrimoireCard className="p-4 space-y-3 border-primary/30 bg-surface/70">
          <form onSubmit={handleJoinCampaign} className="space-y-2.5">
            <p className="text-[10px] font-heading font-bold uppercase tracking-wider text-primary">
              Entrar com Código do Mestre
            </p>
            <input
              type="text"
              required
              maxLength={12}
              placeholder="Código de convite (ex: K7P9X2)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="input-codex py-2 px-3 text-xs w-full uppercase tracking-widest font-mono"
            />
            {errorMsg && <p className="text-[10px] text-red-400 font-bold">{errorMsg}</p>}
            <div className="flex gap-2 justify-end">
              <GrimoireButton type="button" variant="ghost" size="sm" onClick={() => setMode("idle")}>
                Cancelar
              </GrimoireButton>
              <GrimoireButton type="submit" variant="primary" size="sm" disabled={submitting}>
                {submitting ? "Entrando..." : "Juntar-se"}
              </GrimoireButton>
            </div>
          </form>
        </GrimoireCard>
      )}

      {loading ? (
        <GrimoireCard className="p-4 text-xs text-text-muted">Carregando mesas...</GrimoireCard>
      ) : campaigns.length === 0 ? (
        <GrimoireCard className="p-4 border-border/60 bg-surface/40 space-y-1.5">
          <p className="text-xs font-bold text-white">Nenhuma campanha ativa</p>
          <p className="text-[11px] text-text-muted leading-relaxed">
            Crie uma mesa como Mestre ou insira o código de convite do seu grupo para sincronizar chat, rolagens, notas, tesouro e mapa tático.
          </p>
        </GrimoireCard>
      ) : (
        <div className="space-y-2.5">
          {campaigns.map((camp) => {
            const isMaster = camp.master_id === userId;
            return (
              <GrimoireCard key={camp.id} className="p-4 border-border/70 bg-surface/60 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {isMaster && <Crown className="h-3.5 w-3.5 text-primary shrink-0" />}
                      <h4 className="font-heading font-bold text-sm text-white truncate uppercase">
                        {camp.name}
                      </h4>
                    </div>
                    {camp.description && (
                      <p className="text-[10px] text-text-muted line-clamp-1 mt-0.5">{camp.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(camp.id, camp.invite_code)}
                    title="Copiar código de convite"
                    className="px-2 py-1 rounded bg-black/40 border border-primary/20 text-[10px] font-mono text-primary hover:border-primary/50 flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedId === camp.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {camp.invite_code}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => router.push(`/campaigns/${camp.id}`)}
                    className="py-1.5 px-2.5 rounded-lg bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="h-3 w-3" /> Sala da Mesa
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push(`/battlemap?campaign=${camp.id}`)}
                    className="py-1.5 px-2.5 rounded-lg bg-surface border border-border text-text-secondary hover:text-white hover:border-primary/30 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Map className="h-3 w-3" /> Mapa Tático
                  </button>
                </div>
              </GrimoireCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
