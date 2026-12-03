import React from "react";
import { MergedProduct } from "../types";
import { sortSizes } from "../utils/spigaData";

interface SizeMatrixViewProps {
  products: MergedProduct[];
  onSelect: (product: MergedProduct) => void;
}

export const SizeMatrixView: React.FC<SizeMatrixViewProps> = ({ products, onSelect }) => {
  const sizeTotals: Record<string, { ordered: number; received: number; sold: number }> = {};

  products.forEach((p) => {
    Object.entries(p.sizesOrdered).forEach(([sz, ord]) => {
      if (!sizeTotals[sz]) sizeTotals[sz] = { ordered: 0, received: 0, sold: 0 };
      sizeTotals[sz].ordered += ord;
    });
    Object.entries(p.sizesReceived).forEach(([sz, rec]) => {
      if (!sizeTotals[sz]) sizeTotals[sz] = { ordered: 0, received: 0, sold: 0 };
      sizeTotals[sz].received += rec;
    });
    Object.entries(p.sizesSold).forEach(([sz, sld]) => {
      if (!sizeTotals[sz]) sizeTotals[sz] = { ordered: 0, received: 0, sold: 0 };
      sizeTotals[sz].sold += sld;
    });
  });

  const activeSizes = sortSizes(
    Object.keys(sizeTotals).filter(
      (sz) =>
        sizeTotals[sz].ordered > 0 ||
        sizeTotals[sz].received > 0 ||
        sizeTotals[sz].sold > 0,
    ),
  );

  // Compact columns for table (top active sizes)
  const tableSizes = activeSizes;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-luxury text-xl font-semibold text-stone-900">
          Analisi Curva Taglie (Size Curve & Stock Health)
        </h2>
        <p className="text-xs text-stone-500">
          Monitoraggio dettagliato ordinato, ricevuto e venduto per singola taglia
        </p>
      </div>

      {/* Size Curve Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {activeSizes.map((sz) => {
          const tot = sizeTotals[sz];
          const base = tot.received > 0 ? tot.received : tot.ordered;
          const pct = base > 0 ? (tot.sold / base) * 100 : 0;
          const stockLeft = Math.max(0, tot.received - tot.sold);

          return (
            <div key={sz} className="rounded-lg border border-stone-200 bg-white p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-bold text-stone-900">
                  Taglia {sz}
                </span>
                <span className="font-mono-tabular font-semibold text-emerald-800">
                  {pct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between text-xs text-stone-600 tabular-nums">
                <span>
                  Vend: <strong className="text-stone-900">{tot.sold}</strong>
                </span>
                <span>
                  Ric: <strong className="text-stone-900">{tot.received}</strong>
                </span>
              </div>
              <div className="mt-0.5 flex items-baseline justify-between text-[11px] text-stone-400 tabular-nums">
                <span>Ord: {tot.ordered}</span>
                <span>Stock: {stockLeft}</span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${pct >= 50 ? "bg-emerald-600" : "bg-stone-700"}`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Dense SKU Size Matrix Table */}
      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
        <div className="border-b border-stone-200 bg-stone-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-luxury text-base font-semibold text-stone-900">
              Dettaglio Venduto per Modello e Taglia
            </h3>
            <span className="text-xs text-stone-500">
              Formato cella: <strong className="font-mono-tabular">Venduti / Ricevuti</strong> (rosso = taglia esaurita, grigio = in arrivo)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-100/70 text-[11px] text-stone-600 uppercase font-semibold">
              <tr>
                <th scope="col" className="py-2.5 px-4 sticky left-0 bg-stone-100 z-10 min-w-[180px]">
                  Modello & Colore
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Categoria
                </th>
                {tableSizes.map((sz) => (
                  <th
                    key={sz}
                    scope="col"
                    className="py-2.5 px-2 text-center min-w-[50px] font-mono-tabular"
                  >
                    {sz}
                  </th>
                ))}
                <th scope="col" className="py-2.5 px-3 text-right">
                  Vend.
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  Ric.
                </th>
                <th scope="col" className="py-2.5 px-4 text-right">
                  Sell-Out
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className="hover:bg-stone-50 cursor-pointer transition-colors"
                >
                  <td className="py-2 px-4 sticky left-0 bg-white">
                    <div className="font-serif-luxury text-sm font-semibold text-stone-900">
                      {p.styleName}
                    </div>
                    <div className="text-[11px] text-stone-400 truncate max-w-[170px]">
                      {p.colorCode}
                    </div>
                  </td>
                  <td className="py-2 px-3 text-stone-600 whitespace-nowrap">{p.silhouette}</td>

                  {tableSizes.map((sz) => {
                    const ord = p.sizesOrdered[sz] || 0;
                    const rec = p.sizesReceived[sz] || 0;
                    const sld = p.sizesSold[sz] || 0;

                    if (ord === 0 && rec === 0 && sld === 0) {
                      return (
                        <td
                          key={sz}
                          className="py-2 px-2 text-center text-stone-300 font-mono-tabular text-[11px]"
                        >
                          ·
                        </td>
                      );
                    }

                    const rem = Math.max(0, rec - sld);
                    const isSoldOut = rec > 0 && rem === 0;
                    const notRec = rec === 0 && ord > 0;

                    return (
                      <td key={sz} className="py-2 px-1.5 text-center font-mono-tabular">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${
                            isSoldOut
                              ? "bg-rose-100 text-rose-800 font-bold"
                              : sld > 0
                                ? "bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200"
                                : notRec
                                  ? "bg-stone-50 text-stone-400 border border-dashed border-stone-200"
                                  : "bg-stone-100 text-stone-700"
                          }`}
                          title={`Taglia ${sz}: ${sld} venduti / ${rec} ricevuti / ${ord} ordinati`}
                        >
                          {notRec ? `0/${ord}*` : `${sld}/${rec}`}
                        </span>
                      </td>
                    );
                  })}

                  <td className="py-2 px-3 text-right font-mono-tabular font-semibold text-stone-900">
                    {p.unitsSold}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-tabular text-stone-600">
                    {p.unitsReceived}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular font-semibold text-emerald-800">
                    {p.unitsReceived > 0 ? `${p.sellOutPct.toFixed(1)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
