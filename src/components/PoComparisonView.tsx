import React from "react";
import { MergedProduct, OrderItem } from "../types";
import { CheckCircle2, Clock } from "lucide-react";

interface PoComparisonViewProps {
  orders: OrderItem[];
  products: MergedProduct[];
  onSelectPo: (poNumber: string) => void;
}

export const PoComparisonView: React.FC<PoComparisonViewProps> = ({
  orders,
  products,
  onSelectPo,
}) => {
  const poMap = new Map<
    string,
    {
      poNumber: string;
      linesheet: string;
      startShip: string;
      completeShip: string;
      status: string;
      totalUnitsOrdered: number;
      totalWholesaleNet: number;
      totalRetail: number;
      skuKeys: Set<string>;
      items: OrderItem[];
    }
  >();

  orders.forEach((o) => {
    const existing = poMap.get(o.poNumber) || {
      poNumber: o.poNumber,
      linesheet: o.linesheet,
      startShip: o.startShip,
      completeShip: o.completeShip,
      status: o.status,
      totalUnitsOrdered: 0,
      totalWholesaleNet: 0,
      totalRetail: 0,
      skuKeys: new Set<string>(),
      items: [],
    };
    existing.totalUnitsOrdered += o.unitsOrdered;
    existing.totalWholesaleNet += o.extendedWholesaleEur;
    existing.totalRetail += o.extendedRetailEur;
    existing.skuKeys.add(`${o.styleClean}__${o.colorCode.toUpperCase()}`);
    existing.items.push(o);
    poMap.set(o.poNumber, existing);
  });

  const poList = Array.from(poMap.values()).sort((a, b) =>
    a.startShip.localeCompare(b.startShip),
  );

  // Attribute product received/sold across matching POs (proportionally if SKU spans multiple POs)
  const getPoPerformance = (poNumber: string) => {
    const matchingProducts = products.filter((p) => p.poNumbers.includes(poNumber));
    let received = 0;
    let sold = 0;
    let revenue = 0;

    matchingProducts.forEach((p) => {
      if (p.poNumbers.length === 1) {
        received += p.unitsReceived;
        sold += p.unitsSold;
        revenue += p.realizedRevenueEur;
      } else {
        const poOrd = orders
          .filter(
            (o) =>
              o.poNumber === poNumber &&
              o.styleClean === p.styleClean &&
              o.colorCode.toUpperCase() === p.colorCode.toUpperCase(),
          )
          .reduce((acc, o) => acc + o.unitsOrdered, 0);
        const share = p.unitsOrdered > 0 ? poOrd / p.unitsOrdered : 0;
        received += Math.round(p.unitsReceived * share);
        sold += Math.round(p.unitsSold * share);
        revenue += p.realizedRevenueEur * share;
      }
    });

    return { received, sold, revenue, matchingProducts };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-luxury text-xl font-semibold text-stone-900">
          Riepilogo Ordini Sell-In (PO) & Collezioni FW26
        </h2>
        <p className="text-xs text-stone-500">
          Confronto ordini JOOR approvati, finestre di spedizione, merce ricevuta in boutique e sell-out
        </p>
      </div>

      {/* PO Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {poList.map((po) => {
          const perf = getPoPerformance(po.poNumber);
          const deliveryPct =
            po.totalUnitsOrdered > 0 ? (perf.received / po.totalUnitsOrdered) * 100 : 0;
          const sellOutPct = perf.received > 0 ? (perf.sold / perf.received) * 100 : 0;

          return (
            <div
              key={po.poNumber}
              className="rounded-lg border border-stone-200 bg-white p-5 flex flex-col justify-between transition-colors hover:border-stone-400"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-tabular text-[11px] font-semibold text-amber-900 uppercase tracking-wider">
                      PO #{po.poNumber}
                    </span>
                    <h3 className="font-serif-luxury text-lg font-semibold text-stone-900 mt-0.5">
                      {po.linesheet}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded shrink-0">
                    <CheckCircle2 className="h-3 w-3" />
                    {po.status}
                  </span>
                </div>

                {po.startShip && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-stone-500 font-mono-tabular">
                    <Clock className="h-3 w-3 text-stone-400" />
                    <span>
                      Ship: {po.startShip} → {po.completeShip}
                    </span>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-stone-100 py-3 text-center tabular-nums">
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase">Ordinati</span>
                    <span className="font-serif-luxury text-xl font-semibold text-stone-900">
                      {po.totalUnitsOrdered}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase">Ricevuti</span>
                    <span className="font-serif-luxury text-xl font-semibold text-stone-900">
                      {perf.received}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase">Venduti</span>
                    <span className="font-serif-luxury text-xl font-semibold text-emerald-800">
                      {perf.sold}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-stone-600">
                    <span>Consegnato:</span>
                    <span className="font-mono-tabular font-semibold text-stone-900">
                      {deliveryPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-stone-700"
                      style={{ width: `${Math.min(100, deliveryPct)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-stone-600 pt-1">
                    <span>Sell-Out su ricevuto:</span>
                    <span className="font-mono-tabular font-semibold text-emerald-800">
                      {sellOutPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600"
                      style={{ width: `${Math.min(100, sellOutPct)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Wholesale netto:</span>
                    <span className="font-semibold text-stone-900">
                      €{Math.round(po.totalWholesaleNet).toLocaleString("it-IT")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Fatturato realizzato:</span>
                    <span className="font-semibold text-emerald-800">
                      €{Math.round(perf.revenue).toLocaleString("it-IT")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-stone-400">
                    <span>SKU distinti:</span>
                    <span>{po.skuKeys.size}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPo(po.poNumber)}
                className="mt-4 w-full rounded border border-stone-200 py-1.5 text-center text-xs font-medium text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition cursor-pointer"
              >
                Filtra modelli PO #{po.poNumber} →
              </button>
            </div>
          );
        })}
      </div>

      {/* Summary Table of Pending Delivery Items */}
      <div className="overflow-hidden rounded-lg border border-amber-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50/70 px-4 py-3">
          <div>
            <h3 className="font-serif-luxury text-base font-semibold text-amber-950">
              Articoli Ordinati in Attesa di Consegna / Differenze Ricevuto
            </h3>
            <p className="text-xs text-amber-900/80">
              SKU in cui le unità ricevute in negozio risultano inferiori alle unità ordinate in JOOR
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-amber-900">
            {products.filter((p) => p.pendingDelivery > 0).length} SKU con consegna parziale/attesa
          </span>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="border-b border-amber-100 bg-amber-50/40 text-[11px] text-amber-950 uppercase sticky top-0">
              <tr>
                <th className="py-2.5 px-4">PO #</th>
                <th className="py-2.5 px-4">Modello</th>
                <th className="py-2.5 px-3">Colore</th>
                <th className="py-2.5 px-3">Categoria</th>
                <th className="py-2.5 px-3 text-right">Ordinati</th>
                <th className="py-2.5 px-3 text-right">Ricevuti</th>
                <th className="py-2.5 px-4 text-right">In Attesa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products
                .filter((p) => p.pendingDelivery > 0)
                .sort((a, b) => b.pendingDelivery - a.pendingDelivery)
                .map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="py-2 px-4 font-mono-tabular text-stone-500">
                      {p.poNumbers.join(", ")}
                    </td>
                    <td className="py-2 px-4 font-semibold text-stone-900">
                      {p.styleName}{" "}
                      <span className="font-mono-tabular font-normal text-stone-400">
                        #{p.styleNumber}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-stone-600">{p.colorCode}</td>
                    <td className="py-2 px-3 text-stone-600">{p.silhouette}</td>
                    <td className="py-2 px-3 text-right font-mono-tabular">{p.unitsOrdered}</td>
                    <td className="py-2 px-3 text-right font-mono-tabular">{p.unitsReceived}</td>
                    <td className="py-2 px-4 text-right font-mono-tabular font-semibold text-amber-800">
                      {p.pendingDelivery}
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
