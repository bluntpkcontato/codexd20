import { ATTR_INFO } from "@/data/characterConstants";

export function AttrTooltip({ attrKey, onRoll }: { attrKey: string; onRoll?: () => void }) {
  const info = ATTR_INFO[attrKey];
  if (!info) return null;
  const Icon = info.icon;

  return (
    <div className="absolute z-50 bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.8)] pointer-events-none"
      style={{ background: "linear-gradient(135deg, rgba(15,5,35,0.98), rgba(10,5,25,0.98))", border: "1px solid rgba(156,128,51,0.4)" }}>
      <div className="px-4 py-3 border-b border-primary/10" style={{ background: "linear-gradient(90deg, rgba(156,128,51,0.15), transparent)" }}>
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${info.color}`} />
          <p className="font-heading font-bold text-primary text-sm">{info.name}</p>
        </div>
      </div>
      <div className="px-4 py-3 space-y-2">
        <p className="text-xs text-gray-300 leading-relaxed">{info.description}</p>
        <div className="border-t border-primary/10 pt-2">
          <p className="text-xs text-primary/60 font-bold uppercase tracking-wider mb-1">Exemplos de uso</p>
          <p className="text-xs text-gray-400 italic">{info.examples}</p>
        </div>
        <p className="text-xs text-primary/50 text-center">Clique para rolar </p>
      </div>
    </div>
  );
}
