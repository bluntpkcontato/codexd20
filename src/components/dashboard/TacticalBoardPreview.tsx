"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Grid3X3, Move, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getRacePresetImage } from "@/utils/racePresets";
import { BATTLE_MAPS } from "@/data/battleMaps";

type TacticalCharacter = { id: string; name: string; race?: string; image_url?: string };

export function TacticalBoardPreview() {
  const router = useRouter();
  const [characters, setCharacters] = useState<TacticalCharacter[]>([]);
  const map = BATTLE_MAPS[0];

  useEffect(() => {
    let active = true;
    const loadCharacters = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;
      const { data } = await supabase.from("characters").select("id,name,race,image_url").eq("user_id", authData.user.id).order("created_at", { ascending: false }).limit(4);
      if (active) setCharacters(data || []);
    };
    void loadCharacters();
    return () => { active = false; };
  }, []);

  return (
    <section className="overflow-hidden rounded-2xl border border-primary/20 bg-[#071816] shadow-[0_22px_55px_rgba(0,0,0,.28)]">
      <button type="button" onClick={() => router.push("/battlemap")} className="group block w-full text-left" aria-label="Abrir mesa tática">
        <span className="relative block aspect-[16/10] overflow-hidden border-b border-primary/15">
          <Image src={map.image} alt="Prévia das Ruínas de Erídia" fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover transition-transform duration-1000 group-hover:scale-[1.025]" />
          <span className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(255,255,255,.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.22)_1px,transparent_1px)] [background-size:32px_32px]" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#071816] via-transparent to-black/15" />
          <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.18em] text-white/90 backdrop-blur-md"><Grid3X3 className="h-3 w-3 text-primary" /> 5 cenários</span>
          {characters.slice(0, 3).map((character, index) => (
            <span key={character.id} className="absolute h-11 w-11 overflow-hidden rounded-full border-2 border-primary bg-[#081311] shadow-[0_5px_18px_rgba(0,0,0,.65)] ring-2 ring-black/40 transition-transform group-hover:-translate-y-1" style={{ left: `${31 + index * 16}%`, top: `${43 + (index % 2) * 14}%` }} title={character.name}>
              <Image src={character.image_url || getRacePresetImage(character.race || "")} alt={character.name} fill sizes="44px" className="object-cover object-top" />
            </span>
          ))}
          {characters.length === 0 && <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/50 bg-black/60 text-primary shadow-xl backdrop-blur-md"><Move className="h-5 w-5" /></span>}
        </span>
        <span className="flex items-center justify-between gap-4 p-5">
          <span className="min-w-0">
            <span className="eyebrow">Mesa tática</span>
            <span className="mt-1.5 block font-heading text-base font-black uppercase text-white">Construa o campo de batalha</span>
            <span className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#a9aaa1]"><Users className="h-3.5 w-3.5 text-primary" /> Arraste seus heróis pela grade</span>
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-black"><ArrowUpRight className="h-4 w-4" /></span>
        </span>
      </button>
    </section>
  );
}
