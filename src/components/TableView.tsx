import React, { useState } from "react";
import { MergedProduct } from "../types";
import { FALLBACK_FASHION_IMAGE } from "../utils/spigaData";
import { Eye } from "lucide-react";

interface TableViewProps {
  products: MergedProduct[];
  onSelect: (product: MergedProduct) => void;
}

export const TableView: React.FC<TableViewProps> = ({ products, onSelect }) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-stone-700">
          <thead className="border-b border-stone-200 bg-stone-50 font-semibold text-stone-600 uppercase tracking-wider text-[11px]">
            <tr>
              <th scope="col" className="py-3 px-4 w-16">
                Foto
              </th>
              <th scope="col" className="py-3 px-4">
                Modello & Colore
              </th>
              <th scope="col" className="py-3 px-3">
                Categoria
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Ordinati
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Ricevuti
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Venduti
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Giacenza
              </th>
              <th scope="col" className="py-3 px-4 text-right min-w-[140px]">
                <div>Sell-Out %</div>
                <div className="text-[9px] font-mono-tabular normal-case text-stone-400 font-normal">
                  venduti / ricevuti
                </div>
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Retail / Whs
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                Fatturato
              </th>
              <th scope="col" className="py-3 px-3 text-center w-14">
                Scheda
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((p) => {
              const isHigh = p.unitsReceived > 0 && p.sellOutPct >= 70;
              const isSoldOut = p.unitsReceived > 0 && p.stockInStore === 0;
              const isNotDelivered = p.unitsReceived === 0;

              return (
                <tr
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className="hover:bg-amber-50/40 transition-colors cursor-pointer"
                >
                  <td className="py-2 px-4">
                    <div className="h-12 w-10 overflow-hidden rounded bg-stone-100 border border-stone-200">
                      <img
                        src={imgErrors[p.id] ? FALLBACK_FASHION_IMAGE : p.image}
                        alt={p.styleName}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [p.id]: true }))}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                      />
                    </div>
                  </td>

                  <td className="py-2 px-4">
                    <div className="font-serif-luxury text-sm font-semibold text-stone-900">
                      {p.styleName}{" "}
                      <span className="font-mono-tabular text-[11px] font-normal text-stone-400">
                        #{p.styleNumber}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-600">{p.colorCode}</div>
                    {p.fabrication && (
                      <div className="text-[10px] text-stone-400 truncate max-w-xs">
                        {p.fabrication}
                      </div>
                    )}
                  </td>

                  <td className="py-2 px-3">
                    <span className="inline-block rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                      {p.silhouette}
                    </span>
                    <div className="mt-0.5 text-[10px] text-stone-400 font-mono-tabular">
                      {p.poNumbers.join(", ")}
                    </div>
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular text-stone-700">
                    {p.unitsOrdered}
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular text-stone-900 font-medium">
                    {p.unitsReceived}
                    {p.pendingDelivery > 0 && (
                      <span className="block text-[10px] text-amber-700 font-normal">
                        -{p.pendingDelivery} att.
                      </span>
                    )}
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular font-semibold text-stone-900">
                    {p.unitsSold}
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular">
                    {isSoldOut ? (
                      <span className="text-rose-700 font-semibold">0</span>
                    ) : (
                      <span className="text-stone-700">{p.stockInStore}</span>
                    )}
                  </td>

                  <td className="py-2 px-4 text-right font-mono-tabular">
                    {isNotDelivered ? (
                      <span className="text-[11px] text-stone-400">Non ric.</span>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            isSoldOut
                              ? "bg-rose-100 text-rose-900"
                              : isHigh
                                ? "bg-emerald-100 text-emerald-900"
                                : p.unitsSold > 0
                                  ? "bg-amber-100 text-amber-950"
                                  : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {p.sellOutPct.toFixed(1)}%
                        </span>
                        <div className="h-1 w-20 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              isHigh ? "bg-emerald-600" : p.unitsSold > 0 ? "bg-amber-500" : "bg-stone-300"
                            }`}
                            style={{ width: `${Math.min(100, p.sellOutPct)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular">
                    <div className="font-medium text-stone-900">€{p.suggRetailEur}</div>
                    <div className="text-[10px] text-stone-400">€{p.wholesaleEur}</div>
                  </td>

                  <td className="py-2 px-3 text-right font-mono-tabular">
                    <div className="font-semibold text-stone-900">
                      €{Math.round(p.realizedRevenueEur).toLocaleString("it-IT")}
                    </div>
                    <div className="text-[10px] text-stone-400">
                      Whs €{Math.round(p.totalWholesaleEur).toLocaleString("it-IT")}
                    </div>
                  </td>

                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(p);
                      }}
                      className="inline-flex items-center justify-center rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
                      title="Apri scheda modello"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
