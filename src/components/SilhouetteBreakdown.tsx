import React, { useState } from "react";
import { MergedProduct } from "../types";
import { FALLBACK_FASHION_IMAGE } from "../utils/spigaData";

interface SilhouetteBreakdownProps {
  products: MergedProduct[];
  onSelectSilhouette: (silhouette: string) => void;
}

export const SilhouetteBreakdown: React.FC<SilhouetteBreakdownProps> = ({
  products,
  onSelectSilhouette,
}) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const silhouetteMap = new Map<
    string,
    {
      name: string;
      ordered: number;
      received: number;
      sold: number;
      wholesale: number;
      revenue: number;
      skus: MergedProduct[];
    }
  >();

  products.forEach((p) => {
    const sil = p.silhouette || "Apparel";
    const entry = silhouetteMap.get(sil) || {
      name: sil,
      ordered: 0,
      received: 0,
      sold: 0,
      wholesale: 0,
      revenue: 0,
      skus: [],
    };
    entry.ordered += p.unitsOrdered;
    entry.received += p.unitsReceived;
    entry.sold += p.unitsSold;
    entry.wholesale += p.totalWholesaleEur;
    entry.revenue += p.realizedRevenueEur;
    entry.skus.push(p);
    silhouetteMap.set(sil, entry);
  });

  const categories = Array.from(silhouetteMap.values())
    .map((c) => ({
      ...c,
      sellOutPct: c.received > 0 ? (c.sold / c.received) * 100 : 0,
      topStyle: c.skus.reduce(
        (best, cur) =>
          cur.unitsSold > best.unitsSold ||
          (cur.unitsSold === best.unitsSold && cur.sellOutPct > best.sellOutPct)
            ? cur
            : best,
        c.skus[0],
      ),
    }))
    .sort((a, b) => b.sold - a.sold || b.received - a.received);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif-luxury text-xl font-semibold text-stone-900">
          Performance per Categoria & Silhouette
        </h2>
        <p className="text-xs text-stone-500">
          Confronto ordinato, consegnato, venduto e fatturato realizzato per famiglia prodotto
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const isHigh = cat.sellOutPct >= 70;
          const isLow = cat.sellOutPct < 20;

          return (
            <div
              key={cat.name}
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-stone-400 flex flex-col"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif-luxury text-lg font-semibold text-stone-900">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {cat.skus.length} SKU in assortimento
                  </span>
                </div>
                <span
                  className={`font-mono-tabular text-sm font-semibold px-2 py-0.5 rounded ${
                    isHigh
                      ? "bg-emerald-100 text-emerald-900"
                      : cat.sold > 0
                        ? "bg-stone-100 text-stone-900"
                        : "bg-stone-50 text-stone-500"
                  }`}
                >
                  {cat.sellOutPct.toFixed(1)}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    isHigh ? "bg-emerald-600" : isLow ? "bg-amber-500" : "bg-stone-700"
                  }`}
                  style={{ width: `${Math.min(100, cat.sellOutPct)}%` }}
                />
              </div>

              {/* Numbers */}
              <div className="mt-4 grid grid-cols-4 gap-2 border-t border-stone-100 pt-3 text-center text-xs tabular-nums">
                <div>
                  <span className="block text-stone-400 text-[10px] uppercase">Ord.</span>
                  <span className="font-semibold text-stone-800">{cat.ordered}</span>
                </div>
                <div>
                  <span className="block text-stone-400 text-[10px] uppercase">Ric.</span>
                  <span className="font-semibold text-stone-800">{cat.received}</span>
                </div>
                <div>
                  <span className="block text-stone-400 text-[10px] uppercase">Vend.</span>
                  <span className="font-semibold text-emerald-800">{cat.sold}</span>
                </div>
                <div>
                  <span className="block text-stone-400 text-[10px] uppercase">Incasso</span>
                  <span className="font-semibold text-stone-900">
                    €{Math.round(cat.revenue).toLocaleString("it-IT")}
                  </span>
                </div>
              </div>

              {/* Top SKU */}
              {cat.topStyle && (
                <div className="mt-3 rounded border border-stone-200/70 bg-stone-50 p-2.5 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={
                        imgErrors[cat.topStyle.id]
                          ? FALLBACK_FASHION_IMAGE
                          : cat.topStyle.image
                      }
                      alt={cat.topStyle.styleName}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [cat.topStyle.id]: true }))
                      }
                      className="h-9 w-7 rounded object-cover object-top shrink-0 border border-stone-200"
                    />
                    <div className="min-w-0">
                      <span className="block text-[10px] text-stone-400 uppercase tracking-wide">
                        Best Performer
                      </span>
                      <div className="font-medium text-stone-900 truncate">
                        {cat.topStyle.styleName}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-emerald-800 shrink-0">
                    {cat.topStyle.unitsSold}/{cat.topStyle.unitsReceived || cat.topStyle.unitsOrdered} pz
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectSilhouette(cat.name)}
                className="mt-auto pt-3 w-full"
              >
                <span className="block w-full rounded border border-stone-200 py-1.5 text-center text-xs font-medium text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition cursor-pointer">
                  Filtra {cat.name} →
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
