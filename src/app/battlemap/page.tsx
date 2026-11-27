"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, CloudFog, Crosshair, Eye, Flame, FlaskConical, Grid3X3, Hand, Maximize2, Minus, Moon, Move, Navigation, Plus, RotateCcw, Save, Shield, Snowflake, Sparkles, Sprout, Trash2, UserPlus, Users, Wand2, Brush, Eraser, Undo2, Zap, Ban, AlertTriangle, ArrowDown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { BATTLE_MAPS } from "@/data/battleMaps";
import { getRacePresetImage } from "@/utils/racePresets";
import { CodexMark } from "@/components/brand/CodexMark";
import { PRESET_MONSTERS, STATUS_MARKERS, PresetMonster } from "@/data/monsters";

const BOARD_WIDTH = 1600;
const BOARD_HEIGHT = 1000;
const STORAGE_KEY = "codex_tactical_boards_v5";
const DRAWINGS_KEY = "codex_tactical_drawings_v1";

type Character = { id: string; name: string; race?: string; char_class?: string; class_name?: string; level?: number; image_url?: string };

type BoardToken = {
  id: string;
  characterId: string;
  name: string;
  image_url: string;
  isMonster?: boolean;
  isHazard?: boolean;
  hazardType?: "fire" | "vine" | "ice" | "fog";
  x: number;
  y: number;
  size: number;
  statuses?: string[];
};

type SavedBoardState = Record<string, BoardToken[]>;

type DrawLine = {
  points: number[];
  color: string;
  width: number;
  opacity: number;
};

type SavedDrawingsState = Record<string, DrawLine[]>;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function safeImageUrl(url?: string): string {
  if (!url || typeof url !== "string" || url.trim() === "") {
    return getRacePresetImage("Humano");
  }
  return url;
}

interface PresetHazard {
  id: "fire" | "vine" | "ice" | "fog";
  name: string;
  desc: string;
  color: string;
}

const PRESET_HAZARDS: PresetHazard[] = [
  { id: "fire", name: "Zona de Fogo (Bola de Fogo)", desc: "Área circular em chamas. Danos de fogo contínuos.", color: "from-red-600/35 to-orange-500/10 border-red-500" },
  { id: "vine", name: "Crescimento de Espinhos", desc: "Terreno difícil conjurado com vinhas espinhosas.", color: "from-emerald-700/35 to-green-600/10 border-emerald-600" },
  { id: "ice", name: "Nevasca / Zona de Gelo", desc: "Área de frio extremo. Movimento reduzido.", color: "from-cyan-500/30 to-blue-500/10 border-cyan-400" },
  { id: "fog", name: "Névoa / Escuridão Mágica", desc: "Visão totalmente bloqueada por névoa espessa.", color: "from-purple-950/40 to-zinc-900/20 border-purple-500" }
];

function renderHazardIcon(id?: PresetHazard["id"], className = "h-4 w-4") {
  switch (id) {
    case "fire": return <Flame className={`${className} text-orange-400`} />;
    case "vine": return <Sprout className={`${className} text-emerald-400`} />;
    case "ice": return <Snowflake className={`${className} text-cyan-300`} />;
    case "fog": return <CloudFog className={`${className} text-purple-300`} />;
    default: return <Sparkles className={`${className} text-emerald-300`} />;
  }
}

function renderStatusIcon(id: string, className = "h-2.5 w-2.5") {
  switch (id) {
    case "hunters_mark": return <Crosshair className={className} />;
    case "advantage": return <Zap className={className} />;
    case "disadvantage": return <Ban className={className} />;
    case "poisoned": return <FlaskConical className={className} />;
    case "frightened": return <AlertTriangle className={className} />;
    case "prone": return <ArrowDown className={className} />;
    case "charmed": return <Eye className={className} />;
    case "shielded": return <Shield className={className} />;
    case "burning": return <Flame className={className} />;
    case "unconscious": return <Moon className={className} />;
    default: return <Sparkles className={className} />;
  }
}

const BRUSH_COLORS = [
  { value: "#ef4444", label: "Vermelho" },
  { value: "#3b82f6", label: "Azul" },
  { value: "#10b981", label: "Verde" },
  { value: "#eab308", label: "Amarelo" },
  { value: "#a855f7", label: "Roxo" },
  { value: "#ffffff", label: "Branco" }
];

export default function BattleMapPage() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMapId, setActiveMapId] = useState(BATTLE_MAPS[0].id);
  const [boards, setBoards] = useState<SavedBoardState>({});
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [draggingTokenId, setDraggingTokenId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.7);
  const [gridVisible, setGridVisible] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [gridSize, setGridSize] = useState(50);
  const [saved, setSaved] = useState(true);

  // Left sidebar active tab: "heroes" | "monsters" | "effects"
  const [activeTab, setActiveTab] = useState<"heroes" | "monsters" | "effects">("heroes");

  // Selection tools: "select" (tokens & map panning) | "pan" (map only) | "draw" (brush) | "eraser" (eraser)
  const [activeTool, setActiveTool] = useState<"select" | "pan" | "draw" | "eraser">("select");
  const [isPanningMap, setIsPanningMap] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  // Freehand Drawing state
  const [drawings, setDrawings] = useState<SavedDrawingsState>(() => {
    if (typeof window === "undefined") return {};
    try {
      const storedDrawings = window.localStorage.getItem(DRAWINGS_KEY);
      return storedDrawings ? JSON.parse(storedDrawings) : {};
    } catch {
      return {};
    }
  });
  const [brushColor, setBrushColor] = useState("#ef4444");
  const [brushWidth, setBrushWidth] = useState(6);
  const [brushOpacity, setBrushOpacity] = useState(0.8);
  const [isDrawing, setIsDrawing] = useState(false);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const activePointsRef = useRef<number[]>([]);
  const realtimeChannelRef = useRef<any>(null);
  const isRemoteSyncRef = useRef(false);

  const activeMap = BATTLE_MAPS.find(map => map.id === activeMapId) || BATTLE_MAPS[0];
  const activeTokens = useMemo(() => boards[activeMapId] || [], [boards, activeMapId]);
  const activeDrawings = useMemo(() => drawings[activeMapId] || [], [drawings, activeMapId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cid = params.get("campaign");
    if (cid) {
      window.setTimeout(() => setCampaignId(cid), 0);
    }

    try {
      window.localStorage.removeItem("codex_tactical_boards_v1");
      window.localStorage.removeItem("codex_tactical_boards_v2");
      window.localStorage.removeItem("codex_tactical_boards_v3");
      window.localStorage.removeItem("codex_tactical_boards_v4");
    } catch {}

    const storageKey = cid ? `${STORAGE_KEY}_${cid}` : STORAGE_KEY;
    const stored = window.localStorage.getItem(storageKey);
    let restoreTimer: number | undefined;
    if (stored) {
      try {
        const restored = JSON.parse(stored) as SavedBoardState;
        const sanitized: SavedBoardState = {};
        for (const [mapId, tokens] of Object.entries(restored)) {
          if (Array.isArray(tokens)) {
            sanitized[mapId] = tokens.map(t => ({
              ...t,
              name: t.name || "Token",
              image_url: t.isHazard ? "" : safeImageUrl(t.image_url),
              size: typeof t.size === "number" && t.size > 0 ? t.size : 50,
              statuses: Array.isArray(t.statuses) ? t.statuses : []
            }));
          }
        }
        restoreTimer = window.setTimeout(() => setBoards(sanitized), 0);
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    const loadCharacters = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) { setLoading(false); return; }
      const { data } = await supabase.from("characters").select("id,name,race,char_class,class_name,level,image_url").eq("user_id", authData.user.id).order("created_at", { ascending: false });
      setCharacters(data || []);
      setLoading(false);
    };
    void loadCharacters();
    return () => { if (restoreTimer !== undefined) window.clearTimeout(restoreTimer); };
  }, []);

  // Sincronização em tempo real do Mapa Tático quando vinculado a uma Campanha (?campaign=...)
  useEffect(() => {
    if (!campaignId) return;
    const ch = supabase
      .channel(`battlemap_sync_${campaignId}`)
      .on("broadcast", { event: "board_sync" }, (msg: any) => {
        const payload = msg?.payload;
        if (!payload) return;
        isRemoteSyncRef.current = true;
        if (payload.activeMapId) setActiveMapId(payload.activeMapId);
        if (payload.boards) setBoards(payload.boards);
        if (payload.drawings) setDrawings(payload.drawings);
        window.setTimeout(() => {
          isRemoteSyncRef.current = false;
        }, 60);
      })
      .subscribe();
    realtimeChannelRef.current = ch;

    return () => {
      realtimeChannelRef.current = null;
      void supabase.removeChannel(ch);
    };
  }, [campaignId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storageKey = campaignId ? `${STORAGE_KEY}_${campaignId}` : STORAGE_KEY;
      window.localStorage.setItem(storageKey, JSON.stringify(boards));
      setSaved(true);
      if (campaignId && realtimeChannelRef.current && !isRemoteSyncRef.current) {
        void realtimeChannelRef.current.send({
          type: "broadcast",
          event: "board_sync",
          payload: { activeMapId, boards, drawings },
        });
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [boards, drawings, activeMapId, campaignId]);

  useEffect(() => {
    window.localStorage.setItem(DRAWINGS_KEY, JSON.stringify(drawings));
  }, [drawings]);

  // Redraw Canvas when drawings or active map changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    activeDrawings.forEach(line => {
      if (line.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = line.opacity;

      ctx.moveTo(line.points[0], line.points[1]);
      for (let i = 2; i < line.points.length; i += 2) {
        ctx.lineTo(line.points[i], line.points[i + 1]);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1.0;
  }, [activeDrawings, activeMapId]);

  useEffect(() => {
    const fitStage = () => {
      if (!viewportRef.current) return;
      setZoom(clamp((viewportRef.current.clientWidth - 32) / BOARD_WIDTH, 0.45, 1));
    };
    fitStage();
    window.addEventListener("resize", fitStage);
    return () => window.removeEventListener("resize", fitStage);
  }, []);

  const updateActiveTokens = (updater: (tokens: BoardToken[]) => BoardToken[]) => {
    setSaved(false);
    setBoards(current => ({ ...current, [activeMapId]: updater(current[activeMapId] || []) }));
  };

  // Grid Cell Center Spawn Calculator
  const getNextSpawnPosition = (tokensCount: number) => {
    const col = 2 + (tokensCount % 12);
    const row = 2 + Math.floor(tokensCount / 12);
    const xPixels = (col + 0.5) * gridSize;
    const yPixels = (row + 0.5) * gridSize;
    return {
      x: clamp((xPixels / BOARD_WIDTH) * 100, 1, 99),
      y: clamp((yPixels / BOARD_HEIGHT) * 100, 1, 99)
    };
  };

  // Add Hero Token
  const addCharacter = (character: Character) => {
    const existing = activeTokens.find(token => token.characterId === character.id);
    if (existing) { setSelectedTokenId(existing.id); return; }
    const pos = getNextSpawnPosition(activeTokens.length);
    const token: BoardToken = {
      id: `hero-${character.id}`,
      characterId: character.id,
      name: character.name || "Herói",
      image_url: safeImageUrl(character.image_url || getRacePresetImage(character.race || "")),
      isMonster: false,
      x: pos.x,
      y: pos.y,
      size: gridSize,
      statuses: []
    };
    updateActiveTokens(tokens => [...tokens, token]);
    setSelectedTokenId(token.id);
  };

  // Add Monster Token
  const addMonster = (monster: PresetMonster) => {
    const instanceId = `monster-${monster.id}-${crypto.randomUUID()}`;
    const existingCount = activeTokens.filter(t => t.characterId === monster.id).length;
    const monsterName = existingCount > 0 ? `${monster.name} #${existingCount + 1}` : monster.name;
    const initialSize = gridSize * (monster.gridScale || 1);
    const pos = getNextSpawnPosition(activeTokens.length);
    const token: BoardToken = {
      id: instanceId,
      characterId: monster.id,
      name: monsterName,
      image_url: safeImageUrl(monster.image_url),
      isMonster: true,
      x: pos.x,
      y: pos.y,
      size: initialSize,
      statuses: []
    };
    updateActiveTokens(tokens => [...tokens, token]);
    setSelectedTokenId(token.id);
  };

  // Add Spell Hazard Overlay
  const addHazard = (hazard: PresetHazard) => {
    const instanceId = `hazard-${hazard.id}-${crypto.randomUUID()}`;
    const pos = getNextSpawnPosition(activeTokens.length);
    const token: BoardToken = {
      id: instanceId,
      characterId: `hazard-${hazard.id}`,
      name: hazard.name,
      image_url: "",
      isHazard: true,
      hazardType: hazard.id,
      x: pos.x,
      y: pos.y,
      size: gridSize * 2,
      statuses: []
    };
    updateActiveTokens(tokens => [...tokens, token]);
    setSelectedTokenId(token.id);
  };

  const toggleTokenStatus = (tokenId: string, statusId: string) => {
    updateActiveTokens(tokens => tokens.map(token => {
      if (token.id !== tokenId) return token;
      const currentStatuses = token.statuses || [];
      const hasStatus = currentStatuses.includes(statusId);
      const newStatuses = hasStatus
        ? currentStatuses.filter(s => s !== statusId)
        : [...currentStatuses, statusId];
      return { ...token, statuses: newStatuses };
    }));
  };

  // Drag Token Movement
  const moveToken = (event: PointerEvent<HTMLButtonElement>, tokenId: string) => {
    if (activeTool !== "select" || draggingTokenId !== tokenId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    let xPixels = ((event.clientX - rect.left) / rect.width) * BOARD_WIDTH;
    let yPixels = ((event.clientY - rect.top) / rect.height) * BOARD_HEIGHT;
    
    if (snapToGrid) {
      const col = Math.floor(xPixels / gridSize);
      const row = Math.floor(yPixels / gridSize);
      xPixels = (col + 0.5) * gridSize;
      yPixels = (row + 0.5) * gridSize;
    }
    
    const x = clamp((xPixels / BOARD_WIDTH) * 100, 1, 99);
    const y = clamp((yPixels / BOARD_HEIGHT) * 100, 1, 99);
    updateActiveTokens(tokens => tokens.map(token => token.id === tokenId ? { ...token, x, y } : token));
  };

  // Stage Mouse/Touch pointer down coordinate calculator
  const getStageCoords = (clientX: number, clientY: number) => {
    if (!stageRef.current) return { x: 0, y: 0 };
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * BOARD_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * BOARD_HEIGHT;
    return { x, y };
  };

  // Universal stage pointer handlers
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // If either pan or select tools are active and clicking background, drag/pan the map!
    if (activeTool === "pan" || activeTool === "select") {
      setIsPanningMap(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      if (viewportRef.current) {
        panStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          scrollLeft: viewportRef.current.scrollLeft,
          scrollTop: viewportRef.current.scrollTop
        };
      }
      setSelectedTokenId(null);
      return;
    }

    if (activeTool === "draw" || activeTool === "eraser") {
      setIsDrawing(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      const coords = getStageCoords(e.clientX, e.clientY);

      if (activeTool === "draw") {
        activePointsRef.current = [coords.x, coords.y];
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (ctx) {
          ctx.beginPath();
          ctx.fillStyle = brushColor;
          ctx.globalAlpha = brushOpacity;
          ctx.arc(coords.x, coords.y, brushWidth / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;
        }
      } else if (activeTool === "eraser") {
        eraseLinesAt(coords.x, coords.y);
      }
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((activeTool === "pan" || activeTool === "select") && isPanningMap && viewportRef.current) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      viewportRef.current.scrollLeft = panStartRef.current.scrollLeft - dx;
      viewportRef.current.scrollTop = panStartRef.current.scrollTop - dy;
      return;
    }

    if (!isDrawing) return;
    const coords = getStageCoords(e.clientX, e.clientY);

    if (activeTool === "draw") {
      activePointsRef.current.push(coords.x, coords.y);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx && activePointsRef.current.length >= 4) {
        const len = activePointsRef.current.length;
        ctx.beginPath();
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = brushOpacity;
        ctx.moveTo(activePointsRef.current[len - 4], activePointsRef.current[len - 3]);
        ctx.lineTo(activePointsRef.current[len - 2], activePointsRef.current[len - 1]);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }
    } else if (activeTool === "eraser") {
      eraseLinesAt(coords.x, coords.y);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeTool === "pan" || activeTool === "select") {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsPanningMap(false);
      return;
    }

    if (!isDrawing) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDrawing(false);

    if (activeTool === "draw" && activePointsRef.current.length >= 2) {
      const newLine: DrawLine = {
        points: [...activePointsRef.current],
        color: brushColor,
        width: brushWidth,
        opacity: brushOpacity
      };
      setDrawings(prev => {
        const current = prev[activeMapId] || [];
        return { ...prev, [activeMapId]: [...current, newLine] };
      });
      activePointsRef.current = [];
    }
  };

  const eraseLinesAt = (x: number, y: number) => {
    setDrawings(prev => {
      const current = prev[activeMapId] || [];
      const threshold = brushWidth + 14;
      const filtered = current.filter(line => {
        for (let i = 0; i < line.points.length; i += 2) {
          const lx = line.points[i];
          const ly = line.points[i + 1];
          const dist = Math.sqrt((lx - x) ** 2 + (ly - y) ** 2);
          if (dist <= threshold) return false;
        }
        return true;
      });
      if (filtered.length === current.length) return prev;
      return { ...prev, [activeMapId]: filtered };
    });
  };

  const undoLastDrawing = () => {
    setDrawings(prev => {
      const current = prev[activeMapId] || [];
      if (current.length === 0) return prev;
      return { ...prev, [activeMapId]: current.slice(0, -1) };
    });
  };

  const clearAllDrawings = () => {
    setDrawings(prev => ({ ...prev, [activeMapId]: [] }));
  };

  const selectMap = (direction: number) => {
    const index = BATTLE_MAPS.findIndex(map => map.id === activeMapId);
    const next = (index + direction + BATTLE_MAPS.length) % BATTLE_MAPS.length;
    setActiveMapId(BATTLE_MAPS[next].id);
    setSelectedTokenId(null);
  };

  const fitBoard = () => {
    if (!viewportRef.current) return;
    setZoom(clamp((viewportRef.current.clientWidth - 32) / BOARD_WIDTH, 0.4, 1));
  };

  const selectedToken = activeTokens.find(token => token.id === selectedTokenId);

  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[#020b0a] text-white">
      <header className="z-40 flex h-16 shrink-0 items-center justify-between border-b border-primary/15 bg-[#03100f]/95 px-4 backdrop-blur-xl md:px-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => router.push(campaignId ? `/campaigns/${campaignId}` : "/dashboard")} className="flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 text-[9px] font-bold uppercase tracking-wider text-zinc-400 transition-colors hover:border-primary/40 hover:text-primary"><ArrowLeft className="h-3.5 w-3.5" /><span className="hidden sm:inline">{campaignId ? "Sala da Mesa" : "Dashboard"}</span></button>
          <span className="hidden h-6 w-px bg-white/10 sm:block" />
          <CodexMark className="hidden h-8 w-8 text-primary sm:block" />
          <div>
            <span className="block font-heading text-xs font-black uppercase tracking-[.16em] text-primary">Mesa tática</span>
            <span className="hidden text-[8px] uppercase tracking-[.18em] text-zinc-500 sm:block">
              {campaignId ? "Sincronizada com Campanha Online" : "Editor de campo de batalha"}
            </span>
          </div>
        </div>

        {/* Toolbar Switchers */}
        <div className="flex items-center gap-2">
          {/* Tool Selector Widget */}
          <div className="flex items-center gap-1 rounded-lg bg-black/40 p-1 border border-white/5 mr-2">
            <button
              type="button"
              onClick={() => { setActiveTool("select"); setSelectedTokenId(null); }}
              title="Arrastar mapa e mover tokens (Ponteiro)"
              className={`flex h-7 w-7 items-center justify-center rounded transition-all ${
                activeTool === "select" ? "bg-primary/20 text-primary border border-primary/45" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Navigation className="h-3.5 w-3.5 rotate-270" />
            </button>
            <button
              type="button"
              onClick={() => { setActiveTool("pan"); setSelectedTokenId(null); }}
              title="Somente arrastar o mapa (Mão)"
              className={`flex h-7 w-7 items-center justify-center rounded transition-all ${
                activeTool === "pan" ? "bg-primary/20 text-primary border border-primary/45" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => { setActiveTool("draw"); setSelectedTokenId(null); }}
              title="Desenho Livre (Pincel)"
              className={`flex h-7 w-7 items-center justify-center rounded transition-all ${
                activeTool === "draw" ? "bg-primary/20 text-primary border border-primary/45" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Brush className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => { setActiveTool("eraser"); setSelectedTokenId(null); }}
              title="Borracha de Desenhos"
              className={`flex h-7 w-7 items-center justify-center rounded transition-all ${
                activeTool === "eraser" ? "bg-primary/20 text-primary border border-primary/45" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className={`hidden items-center gap-1.5 text-[8px] font-bold uppercase tracking-wider sm:flex ${saved ? "text-emerald-400" : "text-zinc-500"}`}>{saved ? <Check className="h-3 w-3" /> : <Save className="h-3 w-3" />}{saved ? "Salvo" : "Salvando"}</span>
          <button type="button" onClick={() => setGridVisible(value => !value)} aria-pressed={gridVisible} className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-[9px] font-bold uppercase tracking-wider ${gridVisible ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-zinc-500"}`}><Grid3X3 className="h-3.5 w-3.5" /><span className="hidden md:inline">Grade</span></button>
          <button type="button" onClick={() => setSnapToGrid(value => !value)} aria-pressed={snapToGrid} className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-[9px] font-bold uppercase tracking-wider ${snapToGrid ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-zinc-500"}`}><Move className="h-3.5 w-3.5" /><span className="hidden md:inline">Encaixe</span></button>
        </div>
      </header>

      <main className="grid min-h-0 flex-1 lg:grid-cols-[280px_minmax(0,1fr)_280px]">
        {/* Left Sidebar: Library Tabs (Heróis vs Monstros vs Efeitos) */}
        <aside className="order-2 flex flex-col border-t border-white/10 bg-[#051310] lg:order-1 lg:border-r lg:border-t-0">
          <div className="border-b border-white/10 p-3.5">
            <span className="text-[8px] font-bold uppercase tracking-[.2em] text-primary">Biblioteca de Tokens</span>
            <h2 className="mt-1 font-heading text-sm font-black uppercase text-white">Adicionar à Cena</h2>

            {/* Tabs Selector */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-black/40 p-1 border border-white/5">
              <button
                type="button"
                onClick={() => setActiveTab("heroes")}
                className={`flex items-center justify-center gap-1 py-1.5 text-[8px] font-bold uppercase tracking-wider transition-all ${
                  activeTab === "heroes"
                    ? "bg-primary/20 text-primary border border-primary/40 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Heróis
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("monsters")}
                className={`flex items-center justify-center gap-1 py-1.5 text-[8px] font-bold uppercase tracking-wider transition-all ${
                  activeTab === "monsters"
                    ? "bg-red-950/60 text-red-400 border border-red-500/40 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Monstros
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("effects")}
                className={`flex items-center justify-center gap-1 py-1.5 text-[8px] font-bold uppercase tracking-wider transition-all ${
                  activeTab === "effects"
                    ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Magias
              </button>
            </div>
          </div>

          {/* List Content */}
          <div className="custom-scrollbar flex-1 overflow-y-auto p-3 max-h-[calc(100vh-210px)]">
            {activeTab === "heroes" && (
              <div className="space-y-2">
                {loading && <div className="p-4 text-center text-[9px] uppercase tracking-wider text-zinc-600">Abrindo o tomo de heróis...</div>}
                {!loading && characters.length === 0 && (
                  <button type="button" onClick={() => router.push("/characters/new")} className="w-full rounded-xl border border-dashed border-primary/30 p-5 text-center text-[9px] font-bold uppercase tracking-wider text-primary hover:bg-primary/5">
                    Crie um herói para usar como token
                  </button>
                )}
                {characters.map(character => {
                  const onBoard = activeTokens.some(token => token.characterId === character.id);
                  const charImg = safeImageUrl(character.image_url || getRacePresetImage(character.race || ""));
                  return (
                    <button key={character.id} type="button" onClick={() => addCharacter(character)} className={`group flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${onBoard ? "border-primary/35 bg-primary/[.07]" : "border-white/10 bg-black/20 hover:border-primary/35"}`}>
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/15 bg-black">
                        <Image src={charImg} alt="" fill sizes="36px" unoptimized className="object-cover object-top" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-[10px] font-bold uppercase text-white">{character.name}</span>
                        <span className="mt-0.5 block truncate text-[8px] uppercase tracking-wider text-zinc-500">Nv. {character.level || 1} · {character.char_class || character.class_name || "Aventureiro"}</span>
                      </span>
                      {onBoard ? <Check className="h-3.5 w-3.5 text-primary" /> : <UserPlus className="h-3.5 w-3.5 text-zinc-600 group-hover:text-primary" />}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === "monsters" && (
              <div className="space-y-2">
                <p className="text-[8px] font-bold uppercase tracking-wider text-red-400/80 mb-2">Ameaças & Bestiário</p>
                {PRESET_MONSTERS.map(monster => {
                  const monsterImg = safeImageUrl(monster.image_url);
                  return (
                    <button key={monster.id} type="button" onClick={() => addMonster(monster)} className="group flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-950/10 p-2.5 text-left transition-all hover:border-red-500/50 hover:bg-red-950/30 cursor-pointer">
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-red-500/30 bg-black">
                        <Image src={monsterImg} alt="" fill sizes="36px" unoptimized className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-[10px] font-bold uppercase text-red-200">{monster.name}</span>
                        <span className="mt-0.5 block truncate text-[8px] uppercase tracking-wider text-zinc-400">ND {monster.cr} · {monster.size} ({monster.gridScale}x{monster.gridScale})</span>
                      </span>
                      <UserPlus className="h-3.5 w-3.5 text-red-400/60 group-hover:text-red-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === "effects" && (
              <div className="space-y-2">
                <p className="text-[8px] font-bold uppercase tracking-wider text-emerald-400/80 mb-2">Efeitos de Área & Magias</p>
                {PRESET_HAZARDS.map(hazard => (
                  <button key={hazard.id} type="button" onClick={() => addHazard(hazard)} className="group flex w-full items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-3 text-left transition-all hover:border-emerald-500/50 hover:bg-emerald-950/35 cursor-pointer">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-black">
                      {renderHazardIcon(hazard.id, "h-4 w-4")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-heading text-[10px] font-bold uppercase text-emerald-200">{hazard.name}</span>
                      <span className="mt-0.5 block text-[8px] leading-3 text-zinc-400">{hazard.desc}</span>
                    </span>
                    <UserPlus className="h-3.5 w-3.5 text-emerald-400/60 group-hover:text-emerald-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas */}
        <section className="order-1 flex min-h-0 flex-col bg-[#020908] lg:order-2">
          <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#061411] px-3 py-2 md:px-5">
            <button type="button" onClick={() => selectMap(-1)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-primary/40 hover:text-primary" aria-label="Cenário anterior"><ChevronLeft className="h-4 w-4" /></button>
            <div className="min-w-0 text-center"><span className="block truncate font-heading text-xs font-black uppercase tracking-wider text-white">{activeMap.name}</span><span className="mt-0.5 block text-[8px] uppercase tracking-[.18em] text-zinc-500">{activeMap.subtitle} · {activeTokens.length} token{activeTokens.length === 1 ? "" : "s"}</span></div>
            <button type="button" onClick={() => selectMap(1)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-primary/40 hover:text-primary" aria-label="Próximo cenário"><ChevronRight className="h-4 w-4" /></button>
          </div>

          <div
            ref={viewportRef}
            className="custom-scrollbar relative min-h-[58vh] flex-1 overflow-auto bg-[radial-gradient(circle_at_center,rgba(201,168,76,.045),transparent_60%)] p-4 select-none"
          >
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className={`relative isolate overflow-hidden rounded-lg border border-primary/20 bg-black shadow-[0_24px_70px_rgba(0,0,0,.7)] transition-all ${
                (activeTool === "pan" || activeTool === "select") ? (isPanningMap ? "cursor-grabbing" : "cursor-grab") : ""
              } ${activeTool === "draw" ? "cursor-crosshair" : ""} ${activeTool === "eraser" ? "cursor-cell" : ""}`}
              style={{
                width: BOARD_WIDTH,
                height: BOARD_HEIGHT,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
                marginRight: BOARD_WIDTH * (zoom - 1),
                marginBottom: BOARD_HEIGHT * (zoom - 1)
              }}
            >
              {/* Map Background image */}
              <Image src={activeMap.image} alt={activeMap.name} fill priority sizes="1600px" className="pointer-events-none select-none object-cover" draggable={false} />
              <div className="pointer-events-none absolute inset-0 bg-black/[.04]" />
              {gridVisible && <div className="pointer-events-none absolute inset-0 opacity-55" style={{ backgroundImage: "linear-gradient(rgba(245,232,194,.32) 1px, transparent 1px), linear-gradient(90deg, rgba(245,232,194,.32) 1px, transparent 1px)", backgroundSize: `${gridSize}px ${gridSize}px`, boxShadow: "inset 0 0 80px rgba(0,0,0,.22)" }} />}
              
              {/* Canvas Overlay for Freehand drawings */}
              <canvas
                ref={canvasRef}
                width={BOARD_WIDTH}
                height={BOARD_HEIGHT}
                className="absolute inset-0 pointer-events-none z-[6]"
              />

              {/* Render Spell / Hazard Overlays (z-index: 5) */}
              {activeTokens.filter(t => t.isHazard).map(token => {
                const selected = selectedTokenId === token.id;
                const hazardDef = PRESET_HAZARDS.find(h => h.id === token.hazardType);
                const borderStyle = selected ? "border-dashed border-emerald-400 ring-2 ring-emerald-400/25" : "border-emerald-500/50 hover:border-emerald-400";
                
                return (
                  <button
                    key={token.id}
                    type="button"
                    disabled={activeTool !== "select"}
                    onPointerDown={event => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setSelectedTokenId(token.id); setDraggingTokenId(token.id); }}
                    onPointerMove={event => moveToken(event, token.id)}
                    onPointerUp={event => { event.currentTarget.releasePointerCapture(event.pointerId); setDraggingTokenId(null); }}
                    onPointerCancel={() => setDraggingTokenId(null)}
                    className={`absolute z-[5] touch-none rounded-full border-2 bg-gradient-to-br opacity-50 shadow-md ${hazardDef?.color || "from-emerald-500/30 to-zinc-950/20"} ${borderStyle}`}
                    style={{
                      left: `${token.x}%`,
                      top: `${token.y}%`,
                      width: token.size,
                      height: token.size,
                      transform: "translate(-50%, -50%)",
                      cursor: activeTool === "select" ? (draggingTokenId === token.id ? "grabbing" : "grab") : "inherit"
                    }}
                    aria-label={`Mover ${token.name}`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center animate-pulse select-none opacity-80">
                      {renderHazardIcon(hazardDef?.id, "h-9 w-9")}
                    </div>
                    <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-emerald-950/90 border border-emerald-500/35 px-1.5 py-0.5 text-[7px] font-bold text-emerald-200">
                      {token.name}
                    </span>
                  </button>
                );
              })}

              {/* Render Character and Monster Tokens (z-index: 10) */}
              {activeTokens.filter(t => !t.isHazard).map(token => {
                const selected = selectedTokenId === token.id;
                const tokenStatuses = token.statuses || [];
                const tokenImg = safeImageUrl(token.image_url);
                const tokenName = token.name || "Token";
                
                return (
                  <button
                    key={token.id}
                    type="button"
                    disabled={activeTool !== "select"}
                    onPointerDown={event => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setSelectedTokenId(token.id); setDraggingTokenId(token.id); }}
                    onPointerMove={event => moveToken(event, token.id)}
                    onPointerUp={event => { event.currentTarget.releasePointerCapture(event.pointerId); setDraggingTokenId(null); }}
                    onPointerCancel={() => setDraggingTokenId(null)}
                    className={`absolute z-10 touch-none rounded-full border-[3px] bg-[#071210] shadow-[0_8px_22px_rgba(0,0,0,.75)] transition-all ${
                      selected
                        ? (token.isMonster ? "border-red-500 ring-4 ring-red-500/40" : "border-primary ring-4 ring-primary/25")
                        : (token.isMonster ? "border-red-600/80 hover:border-red-400" : "border-[#e8dfc0]/80 hover:border-primary")
                    }`}
                    style={{
                      left: `${token.x}%`,
                      top: `${token.y}%`,
                      width: token.size || gridSize,
                      height: token.size || gridSize,
                      transform: "translate(-50%, -50%)",
                      cursor: activeTool === "select" ? (draggingTokenId === token.id ? "grabbing" : "grab") : "inherit"
                    }}
                    aria-label={`Mover ${tokenName}`}
                  >
                    <Image src={tokenImg} alt={tokenName} fill sizes={`${token.size || gridSize}px`} unoptimized className="pointer-events-none rounded-full object-cover object-top" draggable={false} />
                    
                    {/* Status Badges Overlay (Emojis at top-right of token) */}
                    {tokenStatuses.length > 0 && (
                      <div className="pointer-events-none absolute -top-2 -right-2 flex flex-wrap gap-0.5 max-w-[80px] justify-end z-20">
                        {tokenStatuses.map(statusId => {
                          const statusDef = STATUS_MARKERS.find(s => s.id === statusId);
                          if (!statusDef) return null;
                          return (
                            <span
                              key={statusId}
                              className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] border shadow-md ${statusDef.bg} ${statusDef.color}`}
                              title={statusDef.label}
                            >
                              {renderStatusIcon(statusDef.id, "h-2.5 w-2.5")}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    <span className={`pointer-events-none absolute -bottom-6 left-1/2 max-w-36 -translate-x-1/2 whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold shadow-lg ${
                      token.isMonster ? "bg-red-950/90 text-red-200 border border-red-500/30" : "bg-black/85 text-white border border-white/10"
                    }`}>
                      {tokenName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Canvas Zoom Controls */}
            <div className="sticky bottom-3 z-20 mx-auto mt-3 flex w-fit items-center gap-1 rounded-xl border border-white/10 bg-[#061411]/95 p-1.5 shadow-2xl backdrop-blur-xl">
              <button type="button" onClick={() => setZoom(value => clamp(value - 0.1, 0.4, 1.4))} className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white" aria-label="Diminuir zoom"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-12 text-center text-[9px] font-bold text-zinc-400">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom(value => clamp(value + 0.1, 0.4, 1.4))} className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white" aria-label="Aumentar zoom"><Plus className="h-3.5 w-3.5" /></button>
              <span className="mx-1 h-5 w-px bg-white/10" />
              <button type="button" onClick={fitBoard} className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[8px] font-bold uppercase tracking-wider text-zinc-400 hover:bg-white/5 hover:text-white"><Maximize2 className="h-3.5 w-3.5" /> Ajustar</button>
            </div>
          </div>

          {/* Bottom Maps Selector */}
          <div className="flex gap-2 overflow-x-auto border-t border-white/10 bg-[#061411] p-2.5">
            {BATTLE_MAPS.map(map => <button key={map.id} type="button" onClick={() => { setActiveMapId(map.id); setSelectedTokenId(null); }} className={`group relative h-14 min-w-36 overflow-hidden rounded-lg border text-left transition-all ${map.id === activeMapId ? "border-primary ring-1 ring-primary/30" : "border-white/10 opacity-60 hover:opacity-100"}`}>
              <Image src={map.image} alt="" fill sizes="150px" className="object-cover" /><span className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent" /><span className="absolute inset-y-0 left-0 flex items-center px-3 font-heading text-[9px] font-bold uppercase text-white">{map.name}</span>
            </button>)}
          </div>
        </section>

        {/* Right Sidebar: Properties / Statuses / Freehand Drawing Config */}
        <aside className="order-3 flex flex-col border-t border-white/10 bg-[#051310] lg:border-l lg:border-t-0">
          <div className="border-b border-white/10 p-4"><span className="text-[8px] font-bold uppercase tracking-[.2em] text-primary">Propriedades</span><h2 className="mt-1 font-heading text-sm font-black uppercase">Cena e token</h2></div>
          <div className="space-y-5 p-4 custom-scrollbar flex-1 overflow-y-auto">
            
            {/* Conditional Panel: Show Drawing Controls when activeTool is Brush or Eraser */}
            {(activeTool === "draw" || activeTool === "eraser") ? (
              <div className="space-y-4 rounded-xl border border-primary/30 bg-primary/[.045] p-3.5">
                <div className="flex items-center justify-between border-b border-primary/20 pb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5"><Brush className="h-3 w-3" /> Pincel e Desenho</span>
                  <span className="text-[7.5px] uppercase font-bold text-zinc-500">{activeTool === "draw" ? "Modo Desenho" : "Modo Borracha"}</span>
                </div>

                {activeTool === "draw" && (
                  <>
                    {/* Brush Color Picker */}
                    <div className="space-y-2">
                      <span className="block text-[8px] font-bold uppercase tracking-wider text-zinc-400">Cor do Pincel</span>
                      <div className="grid grid-cols-6 gap-1.5">
                        {BRUSH_COLORS.map(c => (
                          <button
                            key={c.value}
                            type="button"
                            onClick={() => setBrushColor(c.value)}
                            title={c.label}
                            className={`h-5 w-5 rounded-full border transition-all ${
                              brushColor === c.value
                                ? "border-white scale-110 shadow-sm"
                                : "border-transparent opacity-60 hover:opacity-100"
                            }`}
                            style={{ backgroundColor: c.value }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Brush Stroke Width slider */}
                    <label className="block space-y-1.5">
                      <span className="flex justify-between text-[8px] uppercase tracking-wider text-zinc-400">
                        <span>Espessura</span>
                        <span className="text-primary font-bold">{brushWidth}px</span>
                      </span>
                      <input
                        type="range"
                        min="2"
                        max="24"
                        step="2"
                        value={brushWidth}
                        onChange={e => setBrushWidth(Number(e.target.value))}
                        className="w-full accent-[#c9a84c]"
                      />
                    </label>

                    {/* Brush Opacity slider */}
                    <label className="block space-y-1.5">
                      <span className="flex justify-between text-[8px] uppercase tracking-wider text-zinc-400">
                        <span>Opacidade</span>
                        <span className="text-primary font-bold">{Math.round(brushOpacity * 100)}%</span>
                      </span>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={brushOpacity}
                        onChange={e => setBrushOpacity(Number(e.target.value))}
                        className="w-full accent-[#c9a84c]"
                      />
                    </label>
                  </>
                )}

                {activeTool === "eraser" && (
                  <div className="text-[9px] leading-4 text-zinc-400 border border-white/5 bg-black/20 p-2.5 rounded-lg">
                    <Eraser className="inline h-3 w-3 mr-1 text-primary" />
                    <span className="font-bold text-zinc-200">Borracha Ativa:</span> Passe o cursor ou clique em cima das marcações para removê-las instantaneamente do mapa.
                  </div>
                )}

                {/* Undo & Clear Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={undoLastDrawing}
                    disabled={activeDrawings.length === 0}
                    className="flex h-8 items-center justify-center gap-1 bg-black/40 border border-white/10 hover:border-white/20 rounded text-[8px] font-bold uppercase tracking-wider text-zinc-300 disabled:opacity-30"
                  >
                    <Undo2 className="h-3 w-3" /> Desfazer
                  </button>
                  <button
                    type="button"
                    onClick={clearAllDrawings}
                    disabled={activeDrawings.length === 0}
                    className="flex h-8 items-center justify-center gap-1 bg-red-950/20 border border-red-500/25 hover:bg-red-950/35 rounded text-[8px] font-bold uppercase tracking-wider text-red-400 disabled:opacity-30"
                  >
                    <Trash2 className="h-3 w-3" /> Limpar
                  </button>
                </div>
              </div>
            ) : null}

            {/* Grid Size Control */}
            <label className="block space-y-2">
              <span className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                <span>Tamanho da grade</span>
                <span className="text-primary">{gridSize}px</span>
              </span>
              <input type="range" min="32" max="80" step="2" value={gridSize} onChange={event => setGridSize(Number(event.target.value))} className="w-full accent-[#c9a84c]" />
            </label>

            {/* Tokens in Scene */}
            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
              <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-zinc-300"><Users className="h-3.5 w-3.5 text-primary" /> Camadas da cena</span>
              <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto">
                {activeTokens.length === 0 && <p className="py-3 text-center text-[9px] leading-4 text-zinc-600">Adicione tokens pela biblioteca.</p>}
                {activeTokens.map(token => {
                  return (
                    <button
                      key={token.id}
                      type="button"
                      onClick={() => setSelectedTokenId(token.id)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[9px] font-bold ${
                        selectedTokenId === token.id
                          ? (token.isMonster ? "border-red-500/40 bg-red-950/20 text-red-300" : (token.isHazard ? "border-emerald-500/40 bg-emerald-950/20 text-emerald-300" : "border-primary/40 bg-primary/10 text-primary"))
                          : "border-transparent text-zinc-400 hover:bg-white/5"
                      }`}
                    >
                      <Move className="h-3 w-3 shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{token.name || "Token"}</span>
                      {token.isMonster && <span className="text-[7px] bg-red-950 text-red-400 border border-red-500/30 px-1 py-0.5 rounded">MONSTRO</span>}
                      {token.isHazard && <span className="text-[7px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1 py-0.5 rounded">MAGIA</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Token Customization & Status Markers */}
            {selectedToken ? (
              <div className="space-y-4 rounded-xl border border-primary/25 bg-primary/[.045] p-3.5">
                <div className="flex items-center justify-between border-b border-primary/20 pb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-primary">Token Selecionado</span>
                  <span className="text-[8px] font-bold text-zinc-400">{selectedToken.name || "Token"}</span>
                </div>

                {/* Token Size Slider */}
                <label className="block space-y-2">
                  <span className="flex justify-between text-[8px] uppercase tracking-wider text-zinc-400">
                    <span>Dimensão</span>
                    <span className="text-primary font-bold">{selectedToken.size || gridSize}px ({Math.round((selectedToken.size || gridSize) / gridSize)} Quadrado{(selectedToken.size || gridSize) / gridSize > 1 ? "s" : ""})</span>
                  </span>
                  <input
                    type="range"
                    min="32"
                    max="300"
                    step="2"
                    value={selectedToken.size || gridSize}
                    onChange={event => updateActiveTokens(tokens => tokens.map(token => token.id === selectedToken.id ? { ...token, size: Number(event.target.value) } : token))}
                    className="w-full accent-[#c9a84c]"
                  />
                  {/* Preset Buttons for Quick Grid Scaling */}
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    <button type="button" onClick={() => updateActiveTokens(tokens => tokens.map(t => t.id === selectedToken.id ? { ...t, size: gridSize } : t))} className="py-1 text-[8px] font-bold uppercase bg-black/40 border border-white/10 rounded hover:border-primary/40 text-zinc-300">1x1</button>
                    <button type="button" onClick={() => updateActiveTokens(tokens => tokens.map(t => t.id === selectedToken.id ? { ...t, size: gridSize * 2 } : t))} className="py-1 text-[8px] font-bold uppercase bg-black/40 border border-white/10 rounded hover:border-primary/40 text-zinc-300">2x2</button>
                    <button type="button" onClick={() => updateActiveTokens(tokens => tokens.map(t => t.id === selectedToken.id ? { ...t, size: gridSize * 3 } : t))} className="py-1 text-[8px] font-bold uppercase bg-black/40 border border-white/10 rounded hover:border-primary/40 text-zinc-300">3x3</button>
                  </div>
                </label>

                {/* Status Markers Selector Panel - Render ONLY for characters/monsters, not spell hazards */}
                {!selectedToken.isHazard && (
                  <div className="space-y-2 pt-2 border-t border-primary/15">
                    <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                      <Wand2 className="h-3 w-3 text-amber-400" /> Marcadores & Condições
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {STATUS_MARKERS.map(status => {
                        const isActive = (selectedToken.statuses || []).includes(status.id);
                        return (
                          <button
                            key={status.id}
                            type="button"
                            onClick={() => toggleTokenStatus(selectedToken.id, status.id)}
                            className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left text-[8px] font-bold transition-all cursor-pointer ${
                              isActive
                                ? `${status.bg} ${status.color} shadow-sm scale-[1.02]`
                                : "bg-black/30 border-white/10 text-zinc-500 hover:border-white/20 hover:text-zinc-300"
                            }`}
                          >
                            {renderStatusIcon(status.id, "h-3 w-3 shrink-0")}
                            <span className="truncate">{status.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button type="button" onClick={() => { updateActiveTokens(tokens => tokens.filter(token => token.id !== selectedToken.id)); setSelectedTokenId(null); }} className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 text-[8px] font-bold uppercase tracking-wider text-red-400 hover:bg-red-500/10">
                  <Trash2 className="h-3.5 w-3.5" /> Remover token
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-[9px] leading-4 text-zinc-600">
                Selecione um token ou efeito de área no mapa para editar.
              </div>
            )}

            <button type="button" onClick={() => { updateActiveTokens(() => []); setSelectedTokenId(null); }} disabled={activeTokens.length === 0} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/10 text-[8px] font-bold uppercase tracking-wider text-zinc-500 transition-colors hover:border-red-500/25 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30">
              <RotateCcw className="h-3.5 w-3.5" /> Limpar cenário
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}
