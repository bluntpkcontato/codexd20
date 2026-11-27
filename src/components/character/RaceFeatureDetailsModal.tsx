import React, { useEffect } from "react";
import { X } from "lucide-react";
import { RacialFeatureDetail } from "../../data/racialFeatures";

interface RaceFeatureDetailsModalProps {
  feature: RacialFeatureDetail | null;
  onClose: () => void;
}

export default function RaceFeatureDetailsModal({ feature, onClose }: RaceFeatureDetailsModalProps) {
  useEffect(() => {
    if (!feature) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [feature, onClose]);

  if (!feature) return null;

  const complexityStyles = {
    simple: "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400",
    medium: "bg-amber-500/10 border border-amber-500/20 text-amber-400",
    complex: "bg-rose-500/10 border border-rose-500/20 text-rose-400",
  };

  const complexityLabels = {
    simple: "Simples",
    medium: "Média",
    complex: "Complexa",
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className="relative w-full max-w-md rounded-3xl border border-primary/30 p-6 shadow-[0_0_50px_rgba(156,128,51,0.25)] overflow-hidden text-left flex flex-col max-h-[85vh] animate-in scale-in duration-300"
        style={{ background: "linear-gradient(135deg, rgba(20,10,35,0.98), rgba(10,5,20,0.98))" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer p-1"
          aria-label="Fechar modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="space-y-4 overflow-y-auto pr-1">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 id="modal-title" className="font-heading text-xl font-bold text-[#e8dfc0] uppercase tracking-wide">
              {feature.name || "Habilidade Racial"}
            </h3>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${complexityStyles[feature.complexity] || complexityStyles.simple}`}>
              {complexityLabels[feature.complexity] || "Simples"}
            </span>
          </div>

          {/* Resumo */}
          <div className="space-y-1">
            <span className="text-[9px] text-[#c9a84c] uppercase font-bold tracking-widest block">Resumo</span>
            <p className="text-xs text-white leading-relaxed font-serif italic">
              &quot;{feature.shortDescription || "Sem descrição disponível."}&quot;
            </p>
          </div>

          {/* Descrição Completa */}
          {feature.fullDescription && (
            <div className="space-y-1 border-t border-white/5 pt-3">
              <span className="text-[9px] text-[#c9a84c] uppercase font-bold tracking-widest block">Descrição Completa</span>
              <p className="text-xs text-gray-300 leading-relaxed">
                {feature.fullDescription}
              </p>
            </div>
          )}

          {/* Efeitos na Ficha */}
          {feature.mechanicalEffects && feature.mechanicalEffects.length > 0 && (
            <div className="space-y-1 border-t border-white/5 pt-3">
              <span className="text-[9px] text-[#c9a84c] uppercase font-bold tracking-widest block">Efeitos na Ficha</span>
              <ul className="list-disc list-inside space-y-1">
                {feature.mechanicalEffects.map((effect: string, idx: number) => (
                  <li key={idx} className="text-xs text-gray-400 leading-relaxed">
                    {effect}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Exemplo em Jogo */}
          {feature.example && (
            <div className="space-y-1 border-t border-white/5 pt-3">
              <span className="text-[9px] text-[#c9a84c] uppercase font-bold tracking-widest block">Exemplo Prático</span>
              <div className="bg-[#110b22]/30 border border-[#9c8033]/15 rounded-2xl p-3">
                <p className="text-[11px] text-zinc-400 leading-relaxed italic">
                  {feature.example}
                </p>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={onClose} 
          className="w-full mt-6 bg-[#9c8033]/20 border border-[#9c8033]/40 hover:bg-[#9c8033]/30 text-[#c9a84c] font-bold text-xs rounded-2xl py-3.5 transition-colors cursor-pointer"
        >
          Entendi
        </button>
      </div>
    </div>
  );
}
