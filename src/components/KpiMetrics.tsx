import React from "react";
import { MergedProduct, OrderItem } from "../types";
import { TrendingUp, ShoppingBag, Euro, Layers, PackageCheck, Activity } from "lucide-react";

interface KpiMetricsProps {
  products: MergedProduct[];
  orders: OrderItem[];
}

export const KpiMetrics: React.FC<KpiMetricsProps> = ({ products, orders }) => {
  const totalOrdered = products.reduce((acc, p) => acc + p.unitsOrdered, 0);
  const totalReceived = products.reduce((acc, p) => acc + p.unitsReceived, 0);
  const totalSold = products.reduce((acc, p) => acc + p.unitsSold, 0);
  const stockInStore = products.reduce((acc, p) => acc + p.stockInStore, 0);
  const pendingDelivery = products.reduce((acc, p) => acc + p.pendingDelivery, 0);

  const sellOutOnReceived = totalReceived > 0 ? (totalSold / totalReceived) * 100 : 0;
  const sellOutOnOrdered = totalOrdered > 0 ? (totalSold / totalOrdered) * 100 : 0;
  const deliveryRate = totalOrdered > 0 ? (totalReceived / totalOrdered) * 100 : 0;

  const totalWholesaleNet = products.reduce((acc, p) => acc + p.totalWholesaleEur, 0);
  const totalRetailPotential = products.reduce((acc, p) => acc + p.totalRetailEur, 0);
  const realizedRevenueEur = products.reduce((acc, p) => acc + p.realizedRevenueEur, 0);
  const avgMarkup = totalWholesaleNet > 0 ? totalRetailPotential / totalWholesaleNet : 0;

  const uniqueStyles = new Set(products.map((p) => p.styleClean)).size;
  const uniquePOs = new Set(orders.map((o) => o.poNumber)).size;

  const bestSellersCount = products.filter((p) => p.unitsReceived > 0 && p.sellOutPct >= 70).length;
  const soldItemsCount = products.filter((p) => p.unitsSold > 0).length;
  const slowOrZeroReceivedCount = products.filter(
    (p) => p.unitsReceived > 0 && p.unitsSold === 0,
  ).length;

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {/* 1. Sell-Out Rate */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Sell-Out su Ricevuto</span>
          <TrendingUp className="h-4 w-4 text-emerald-700 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-serif-luxury text-3xl font-semibold text-stone-900 tabular-nums">
            {sellOutOnReceived.toFixed(1)}%
          </span>
          <span className="text-[11px] text-stone-500 font-mono-tabular">
            {sellOutOnOrdered.toFixed(1)}% su ord.
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${Math.min(100, sellOutOnReceived)}%` }}
          />
        </div>
        <div className="mt-2 text-[11px] text-stone-500 font-mono-tabular">
          {totalSold} venduti / {totalReceived} ricevuti
        </div>
      </div>

      {/* 2. Units Movement */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Capi Venduti / Stock</span>
          <ShoppingBag className="h-4 w-4 text-stone-600 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-serif-luxury text-3xl font-semibold text-stone-900 tabular-nums">
            {totalSold}
          </span>
          <span className="text-xs text-stone-500 tabular-nums">
            / {totalReceived} ric.
          </span>
        </div>
        <div className="mt-2 text-xs text-stone-600 tabular-nums">
          Giacenza negozio: <strong className="text-stone-900">{stockInStore} pz</strong>
        </div>
        <div className="mt-0.5 text-[11px] text-stone-400 tabular-nums">
          Ordinati totali: {totalOrdered} pz
        </div>
      </div>

      {/* 3. Realized Revenue */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Fatturato Realizzato</span>
          <Euro className="h-4 w-4 text-amber-800 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-stone-900 tabular-nums">
            €{Math.round(realizedRevenueEur).toLocaleString("it-IT")}
          </span>
        </div>
        <div className="mt-2 text-xs text-stone-500 tabular-nums">
          Potenziale: €{Math.round(totalRetailPotential).toLocaleString("it-IT")}
        </div>
        <div className="mt-0.5 text-[11px] text-stone-400 tabular-nums">
          {totalRetailPotential > 0
            ? `${((realizedRevenueEur / totalRetailPotential) * 100).toFixed(1)}% realizzato`
            : "—"}
        </div>
      </div>

      {/* 4. Wholesale Investment */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Valore Sell-In Netto</span>
          <Euro className="h-4 w-4 text-stone-500 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-stone-900 tabular-nums">
            €{Math.round(totalWholesaleNet).toLocaleString("it-IT")}
          </span>
        </div>
        <div className="mt-2 text-xs text-stone-500 tabular-nums">
          Markup medio:{" "}
          <strong className="text-stone-800">{avgMarkup.toFixed(2)}×</strong>
        </div>
        <div className="mt-0.5 text-[11px] text-stone-400 tabular-nums">
          In {uniquePOs} ordini PO attivi
        </div>
      </div>

      {/* 5. Delivery Status */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Avanzamento Consegne</span>
          <PackageCheck className="h-4 w-4 text-stone-600 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-serif-luxury text-3xl font-semibold text-stone-900 tabular-nums">
            {deliveryRate.toFixed(1)}%
          </span>
          <span className="text-xs text-stone-500">consegnato</span>
        </div>
        <div className="mt-2 h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-stone-700 transition-all duration-500"
            style={{ width: `${Math.min(100, deliveryRate)}%` }}
          />
        </div>
        <div className="mt-2 text-[11px] text-stone-500 tabular-nums">
          In attesa: <strong className="text-amber-800">{pendingDelivery} pz</strong>
        </div>
      </div>

      {/* 6. Catalog Velocity */}
      <div className="rounded-lg border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>Assortimento & Ritmo</span>
          <Layers className="h-4 w-4 text-stone-500 shrink-0" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-serif-luxury text-3xl font-semibold text-stone-900 tabular-nums">
            {products.length}
          </span>
          <span className="text-xs text-stone-500 tabular-nums">
            SKU ({uniqueStyles} mod.)
          </span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-800 font-medium tabular-nums">
          <Activity className="h-3.5 w-3.5 shrink-0" />
          <span>
            {soldItemsCount} con vendite · {bestSellersCount} ≥70%
          </span>
        </div>
        <div className="mt-0.5 text-[11px] text-stone-400 tabular-nums">
          {slowOrZeroReceivedCount} ricevuti a 0 vendite
        </div>
      </div>
    </section>
  );
};
