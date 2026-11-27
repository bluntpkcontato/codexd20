/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Send,
  Dices,
  Users,
  ScrollText,
  Coins,
  Map,
  Crown,
  Copy,
  Check,
  Shield,
  Heart,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getRacePresetImage } from "@/utils/racePresets";
import { CodexMark } from "@/components/brand/CodexMark";

export default function CampaignRoomPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = String(params?.id || "");

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState("Aventureiro");
  const [campaign, setCampaign] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [partyCharacters, setPartyCharacters] = useState<Record<string, any>>({});
  const [myCharacters, setMyCharacters] = useState<any[]>([]);
  const [activeCharId, setActiveCharId] = useState<string>("");

  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [noteTitle, setNoteTitle] = useState("Crônicas da Sessão");
  const [noteContent, setNoteContent] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [treasury, setTreasury] = useState<{
    platinum: number;
    gold: number;
    electrum: number;
    silver: number;
    copper: number;
    items: string[];
  }>({
    platinum: 0,
    gold: 0,
    electrum: 0,
    silver: 0,
    copper: 0,
    items: [],
  });
  const [newLootItem, setNewLootItem] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const loadRoomData = useCallback(async () => {
    if (!campaignId) return;
    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData?.user;
    if (!currentUser) {
      router.push("/login");
      return;
    }
    setUser(currentUser);
    const fallbackName =
      currentUser.user_metadata?.username ||
      (currentUser.email ? currentUser.email.split("@")[0] : "Aventureiro");
    setUsername(fallbackName);

    const { data: camp } = await supabase
      .from("campaigns")
      .select("*")
      .eq("id", campaignId)
      .single();

    if (!camp) {
      router.push("/dashboard");
      return;
    }
    setCampaign(camp);

    const { data: memberRows } = await supabase
      .from("campaign_members")
      .select("*")
      .eq("campaign_id", campaignId);
    const mList = memberRows || [];
    setMembers(mList);

    const myMembership = mList.find((m: any) => m.user_id === currentUser.id);
    if (myMembership?.character_id) {
      setActiveCharId(myMembership.character_id);
    }

    const { data: ownChars } = await supabase
      .from("characters")
      .select("*")
      .eq("user_id", currentUser.id);
    setMyCharacters(ownChars || []);

    const charIds = mList.map((m: any) => m.character_id).filter(Boolean);
    if (charIds.length > 0) {
      const { data: pChars } = await supabase
        .from("characters")
        .select("*")
        .in("id", charIds);
      const mapChars: Record<string, any> = {};
      (pChars || []).forEach((c: any) => {
        mapChars[c.id] = c;
      });
      setPartyCharacters(mapChars);
    }

    const { data: msgRows } = await supabase
      .from("campaign_messages")
      .select("*")
      .eq("campaign_id", campaignId)
      .order("created_at", { ascending: true })
      .limit(100);
    setMessages(msgRows || []);

    const { data: noteRow } = await supabase
      .from("campaign_notes")
      .select("*")
      .eq("campaign_id", campaignId)
      .maybeSingle();
    if (noteRow) {
      setNoteTitle(noteRow.title || "Crônicas da Sessão");
      setNoteContent(noteRow.content || "");
    }

    const { data: treasRow } = await supabase
      .from("campaign_treasury")
      .select("*")
      .eq("campaign_id", campaignId)
      .maybeSingle();
    if (treasRow) {
      setTreasury({
        platinum: Number(treasRow.platinum || 0),
        gold: Number(treasRow.gold || 0),
        electrum: Number(treasRow.electrum || 0),
        silver: Number(treasRow.silver || 0),
        copper: Number(treasRow.copper || 0),
        items: Array.isArray(treasRow.items) ? treasRow.items : [],
      });
    }

    setLoading(false);
  }, [campaignId, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRoomData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRoomData]);

  useEffect(() => {
    if (!campaignId) return;
    const channel = supabase
      .channel(`campaign_room_${campaignId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "campaign_messages", filter: `campaign_id=eq.${campaignId}` },
        (payload: any) => {
          const newMsg = payload?.new;
          if (!newMsg || (newMsg.campaign_id && newMsg.campaign_id !== campaignId)) return;
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "campaign_notes", filter: `campaign_id=eq.${campaignId}` },
        (payload: any) => {
          const row = payload?.new;
          if (!row || (row.campaign_id && row.campaign_id !== campaignId)) return;
          setNoteTitle(row.title || "Crônicas da Sessão");
          setNoteContent(row.content || "");
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "campaign_treasury", filter: `campaign_id=eq.${campaignId}` },
        (payload: any) => {
          const row = payload?.new;
          if (!row || (row.campaign_id && row.campaign_id !== campaignId)) return;
          setTreasury({
            platinum: Number(row.platinum || 0),
            gold: Number(row.gold || 0),
            electrum: Number(row.electrum || 0),
            silver: Number(row.silver || 0),
            copper: Number(row.copper || 0),
            items: Array.isArray(row.items) ? row.items : [],
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [campaignId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const activeChar = myCharacters.find((c) => c.id === activeCharId) || null;
  const isMaster = campaign?.master_id === user?.id;

  const handleBindCharacter = async (charId: string) => {
    setActiveCharId(charId);
    if (!user?.id || !campaignId) return;
    if (isMaster) {
      await supabase
        .from("campaign_members")
        .update({ character_id: charId || null })
        .eq("campaign_id", campaignId);
    } else if (campaign?.invite_code) {
      await supabase.rpc("join_campaign_by_code", {
        p_invite_code: campaign.invite_code,
        p_character_id: charId || null,
      });
    }
    await loadRoomData();
  };

  const postMessage = async (content: string, type: "text" | "roll" | "system" = "text") => {
    if (!content.trim() || !user?.id || !campaignId) return;
    const payload = {
      campaign_id: campaignId,
      user_id: user.id,
      username,
      character_name: activeChar?.name || (isMaster ? "Mestre" : username),
      content: content.trim(),
      type,
    };
    const { data } = await supabase.from("campaign_messages").insert([payload]).select().single();
    if (data) {
      setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data]));
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput;
    setChatInput("");
    await postMessage(text, "text");
  };

  const handleQuickRoll = async (sides: number, mode: "normal" | "adv" | "dis" = "normal") => {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    const r1 = (buf[0] % sides) + 1;
    const r2 = (buf[1] % sides) + 1;

    if (mode === "normal") {
      const tag = sides === 20 && r1 === 20 ? " [CRÍTICO NATURAL!]" : sides === 20 && r1 === 1 ? " [FALHA CRÍTICA!]" : "";
      await postMessage(`Rolou 1d${sides} -> Resultado: ${r1}${tag}`, "roll");
    } else {
      const chosen = mode === "adv" ? Math.max(r1, r2) : Math.min(r1, r2);
      const label = mode === "adv" ? "Vantagem" : "Desvantagem";
      await postMessage(`Rolou 2d${sides} (${label}: ${r1}, ${r2}) -> Resultado: ${chosen}`, "roll");
    }
  };

  const handleSaveNotes = async () => {
    if (!campaignId || !user?.id) return;
    setSavingNotes(true);
    try {
      await supabase.from("campaign_notes").upsert(
        {
          campaign_id: campaignId,
          title: noteTitle.trim() || "Crônicas da Sessão",
          content: noteContent,
          updated_by: user.id,
        },
        { onConflict: "campaign_id" }
      );
    } finally {
      setSavingNotes(false);
    }
  };

  const updateTreasuryState = async (next: typeof treasury) => {
    setTreasury(next);
    if (!campaignId) return;
    await supabase.from("campaign_treasury").upsert(
      {
        campaign_id: campaignId,
        ...next,
      },
      { onConflict: "campaign_id" }
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-primary font-heading uppercase tracking-widest text-sm">
        Abrindo Sala da Campanha...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-primary/20 bg-[#03100f]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:border-primary/40 hover:text-primary cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <CodexMark className="hidden h-8 w-8 text-primary sm:block shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isMaster && <Crown className="h-3.5 w-3.5 text-primary shrink-0" />}
                <h1 className="font-heading text-sm md:text-base font-black uppercase tracking-wider text-white truncate">
                  {campaign?.name}
                </h1>
              </div>
              <p className="text-[10px] text-text-muted truncate">
                {isMaster ? "Mestre da Mesa" : "Jogador Conectado"} • Sincronização Realtime Ativa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {campaign?.invite_code && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(campaign.invite_code);
                  setCopiedCode(true);
                  window.setTimeout(() => setCopiedCode(false), 1800);
                }}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 text-xs font-mono font-bold text-primary hover:bg-primary/20 cursor-pointer"
                title="Copiar código de convite da mesa"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {campaign.invite_code}
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push(`/battlemap?campaign=${campaignId}`)}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-primary text-background px-3.5 text-[10px] font-heading font-black uppercase tracking-wider hover:opacity-90 cursor-pointer"
            >
              <Map className="h-3.5 w-3.5" />
              Mapa Tático
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Tabletop Grid */}
      <main className="mx-auto max-w-[1440px] w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-6">
        {/* Left: Party Roster & Active Character Selector */}
        <section className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
            <p className="text-[10px] font-heading font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Sua Identidade na Mesa
            </p>
            <select
              value={activeCharId}
              onChange={(e) => handleBindCharacter(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-white outline-none focus:border-primary"
            >
              <option value="">{isMaster ? "Atuar como Mestre" : "-- Vincular Personagem --"}</option>
              {myCharacters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Nv. {c.level || 1} {c.char_class || c.class_name})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
            <p className="text-[10px] font-heading font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Grupo Conectado ({members.length})
            </p>
            <div className="space-y-2.5">
              {members.map((m, idx) => {
                const char = m.character_id ? partyCharacters[m.character_id] : null;
                return (
                  <div key={`${m.user_id}-${idx}`} className="p-3 rounded-xl border border-white/5 bg-black/25 flex items-center gap-3">
                    {char ? (
                      <>
                        <div className="relative h-10 w-10 rounded-full overflow-hidden border border-primary/30 shrink-0 bg-black">
                          <Image
                            src={char.image_url || getRacePresetImage(char.race) || "/portrait-placeholder.png"}
                            alt={char.name}
                            fill
                            sizes="40px"
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white truncate">{char.name}</p>
                          <p className="text-[10px] text-gray-400 truncate">
                            Nv. {char.level || 1} • {char.char_class || char.class_name}
                          </p>
                          <div className="flex gap-2 mt-1 text-[10px] font-bold">
                            <span className="text-emerald-400 flex items-center gap-0.5">
                              <Heart className="h-2.5 w-2.5" /> {char.current_hp ?? char.stats?.currentHp ?? 10}/{char.max_hp ?? char.stats?.maxHp ?? 10}
                            </span>
                            <span className="text-sky-400 flex items-center gap-0.5">
                              <Shield className="h-2.5 w-2.5" /> CA {char.armor_class ?? 10}
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-xs">
                        {m.role === "master" ? (
                          <Crown className="h-4 w-4 text-primary shrink-0" />
                        ) : (
                          <Users className="h-4 w-4 text-gray-500 shrink-0" />
                        )}
                        <span className="font-bold text-gray-200">
                          {m.role === "master" ? "Mestre do Jogo" : "Jogador da Mesa"}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Center: Live Chat & Shared Dice Roller */}
        <section className="lg:col-span-5 flex flex-col rounded-2xl border border-border bg-surface/50 overflow-hidden min-h-[520px]">
          <div className="p-3.5 border-b border-border bg-black/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                <Dices className="h-3.5 w-3.5" /> Chat & Rolagens da Mesa
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickRoll(20, "adv")}
                  className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  Vantagem
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRoll(20, "dis")}
                  className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-[10px] font-bold text-red-300 hover:bg-red-500/25 cursor-pointer"
                >
                  Desvantagem
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[4, 6, 8, 10, 12, 20, 100].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleQuickRoll(d)}
                  className="px-2.5 py-1 rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 text-xs font-heading font-bold cursor-pointer"
                >
                  d{d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[420px]">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-gray-500 py-12 italic">
                A taverna está silenciosa. Envie uma mensagem ou role os dados para iniciar a sessão!
              </p>
            ) : (
              messages.map((msg, i) => {
                const isRoll = msg.type === "roll";
                const isMine = msg.user_id === user?.id;
                return (
                  <div
                    key={msg.id || i}
                    className={`p-3 rounded-xl border text-xs ${
                      isRoll
                        ? "border-primary/40 bg-primary/10 text-white"
                        : isMine
                          ? "border-emerald-500/25 bg-emerald-950/20 text-gray-200 ml-6"
                          : "border-white/10 bg-black/30 text-gray-200 mr-6"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="font-bold text-primary uppercase">
                        {msg.character_name || msg.username}
                      </span>
                      <span className="text-gray-500">
                        {msg.created_at ? new Date(msg.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : ""}
                      </span>
                    </div>
                    <p className={isRoll ? "font-heading font-bold text-sm text-amber-200" : "leading-relaxed"}>
                      {msg.content}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendChat} className="p-3 border-t border-border bg-black/30 flex gap-2">
            <input
              type="text"
              placeholder="Falar na mesa ou narrar ação..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs text-white outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-background font-bold text-xs flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>

        {/* Right: Shared Notes & Party Treasury */}
        <section className="lg:col-span-4 space-y-4">
          {/* Shared Campaign Notes */}
          <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                <ScrollText className="h-3.5 w-3.5" /> {noteTitle}
              </span>
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="px-2.5 py-1 rounded-lg bg-primary/15 border border-primary/30 text-primary text-[10px] font-bold flex items-center gap-1 hover:bg-primary/25 cursor-pointer"
              >
                <Save className="h-3 w-3" />
                {savingNotes ? "Salvando..." : "Salvar Notas"}
              </button>
            </div>
            <textarea
              rows={6}
              placeholder="Pistas de NPCs, missões ativas e anotações compartilhadas do grupo..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="w-full rounded-xl border border-border bg-background p-3 text-xs text-gray-200 outline-none focus:border-primary resize-y"
            />
          </div>

          {/* Party Treasury */}
          <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
            <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
              <Coins className="h-3.5 w-3.5" /> Tesouro Coletivo (5e)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {([
                { key: "platinum", label: "PL", color: "text-slate-200" },
                { key: "gold", label: "PO", color: "text-amber-400" },
                { key: "electrum", label: "PE", color: "text-cyan-300" },
                { key: "silver", label: "PP", color: "text-zinc-300" },
                { key: "copper", label: "PC", color: "text-orange-400" },
              ] as const).map((coin) => (
                <label key={coin.key} className="bg-black/30 border border-white/5 rounded-xl p-2 text-center block">
                  <span className={`text-[10px] font-heading font-black block ${coin.color}`}>{coin.label}</span>
                  <input
                    type="number"
                    min={0}
                    value={treasury[coin.key]}
                    onChange={(e) =>
                      updateTreasuryState({
                        ...treasury,
                        [coin.key]: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 w-full bg-transparent text-center text-xs font-bold text-white outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Adicionar espólio do grupo..."
                  value={newLootItem}
                  onChange={(e) => setNewLootItem(e.target.value)}
                  className="flex-1 rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-white outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newLootItem.trim()) return;
                    void updateTreasuryState({
                      ...treasury,
                      items: [...treasury.items, newLootItem.trim()],
                    });
                    setNewLootItem("");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-primary/15 border border-primary/30 text-primary text-xs font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {treasury.items.map((item, idx) => (
                  <div key={`${item}-${idx}`} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/25 border border-white/5 text-xs text-gray-300">
                    <span className="truncate">{item}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateTreasuryState({
                          ...treasury,
                          items: treasury.items.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-gray-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
