import React from "react";
import { Info } from "lucide-react";
import { RacialFeatureDetail, hasUsefulFeatureDetails } from "../../data/racialFeatures";

interface RaceFeatureCardProps {
  feature: RacialFeatureDetail;
  onOpenDetails: (feature: RacialFeatureDetail) => void;
}

export default function RaceFeatureCard({ feature, onOpenDetails }: RaceFeatureCardProps) {
  const complexityStyles = {
    simple: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    medium: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    complex: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
  };

  const complexityLabels = {
    simple: "Simples",
    medium: "Média",
    complex: "Complexa",
  };

  return (
    <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl flex flex-col justify-between hover:border-primary/20 transition-colors">
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
          <span className="font-heading font-bold text-xs text-[#e8dfc0] uppercase tracking-wide">
            {feature.name}
          </span>
          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${complexityStyles[feature.complexity]}`}>
            {complexityLabels[feature.complexity]}
          </span>
        </div>
        <p className="text-[10px] text-[#8a8a93] leading-relaxed">
          {feature.shortDescription}
        </p>
      </div>
      {hasUsefulFeatureDetails(feature) && (
        <button
          type="button"
          onClick={() => onOpenDetails(feature)}
          className="text-[9px] font-bold text-primary hover:text-white uppercase tracking-wider flex items-center gap-1 mt-auto self-start bg-primary/10 border border-primary/20 hover:border-primary/50 px-2 py-1 rounded-lg hover:bg-primary/25 transition-all cursor-pointer"
        >
          <Info className="w-2.5 h-2.5" /> Ver detalhes
        </button>
      )}
    </div>
  );
}
