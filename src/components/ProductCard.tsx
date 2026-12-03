import React, { useState } from "react";
import { MergedProduct } from "../types";
import { FALLBACK_FASHION_IMAGE, sortSizes } from "../utils/spigaData";
import { Eye, Clock } from "lucide-react";

interface ProductCardProps {
  product: MergedProduct;
  onSelect: (product: MergedProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const [imgError, setImgError] = useState(false);

  const isSoldOut = product.unitsReceived > 0 && product.stockInStore === 0;
  const isHighVelocity = product.unitsReceived > 0 && product.sellOutPct >= 70;
  const isNotDelivered = product.unitsReceived === 0;
  const isSlowMover = product.unitsReceived > 0 && product.sellOutPct < 40;

  const sizeKeys = sortSizes(
    Array.from(
      new Set([
        ...Object.keys(product.sizesOrdered),
        ...Object.keys(product.sizesReceived),
        ...Object.keys(product.sizesSold),
      ]),
    ),
  );

  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-colors hover:border-stone-400 cursor-pointer"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
        <img
          src={imgError ? FALLBACK_FASHION_IMAGE : product.image}
          alt={`${product.styleName} ${product.colorCode}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top-left silhouette */}
        <div className="absolute top-2.5 left-2.5 bg-white/95 px-2 py-0.5 text-[11px] font-medium text-stone-800 rounded border border-stone-200/80">
          {product.silhouette}
        </div>

        {/* Top-right status badge */}
        <div
          className={`absolute top-2.5 right-2.5 px-2 py-0.5 text-[11px] font-semibold rounded tabular-nums ${
            isSoldOut
              ? "bg-rose-900 text-white"
              : isHighVelocity
                ? "bg-emerald-900 text-white"
                : isNotDelivered
                  ? "bg-stone-800/85 text-stone-100"
                  : product.unitsSold > 0
                    ? "bg-amber-50 text-amber-950 border border-amber-300"
                    : "bg-white/95 text-stone-700 border border-stone-200"
          }`}
        >
          {isSoldOut
            ? "SOLD OUT 100%"
            : isNotDelivered
              ? "In arrivo"
              : `${product.sellOutPct.toFixed(0)}% · ${product.unitsSold}/${product.unitsReceived} pz`}
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-stone-900/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded bg-white px-3 py-1.5 text-xs font-medium text-stone-900 border border-stone-200">
            <Eye className="h-3.5 w-3.5" />
            Apri dettaglio SKU
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div>
          <h3 className="font-serif-luxury text-lg font-semibold tracking-wide text-stone-900 group-hover:text-amber-900 transition-colors leading-snug">
            {product.styleName}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
            <span className="truncate max-w-[175px]" title={product.colorCode}>
              {product.colorCode}
            </span>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <span className="font-mono-tabular text-[11px]">#{product.styleNumber}</span>
          </div>
        </div>

        {/* Progress & Quantities */}
        <div className="mt-3">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-stone-600">
              Venduti: <strong className="text-stone-900">{product.unitsSold}</strong>
            </span>
            <span className="text-stone-600">
              Ric: <strong className="text-stone-900">{product.unitsReceived}</strong>{" "}
              <span className="text-stone-400">/ Ord: {product.unitsOrdered}</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className={`h-full transition-all duration-300 ${
                isHighVelocity
                  ? "bg-emerald-600"
                  : isSlowMover && product.unitsSold > 0
                    ? "bg-amber-500"
                    : product.unitsSold > 0
                      ? "bg-stone-700"
                      : "bg-stone-300"
              }`}
              style={{ width: `${Math.min(100, product.sellOutPct)}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-stone-500 font-mono-tabular">
            <span>Stock negozio: {product.stockInStore} pz</span>
            {product.pendingDelivery > 0 && (
              <span className="text-amber-800">+{product.pendingDelivery} in arrivo</span>
            )}
          </div>
        </div>

        {/* Prices */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-100 pt-2.5 text-xs tabular-nums">
          <div>
            <span className="block text-stone-400 text-[11px]">Retail / Whs</span>
            <span className="font-semibold text-stone-900">
              €{product.suggRetailEur}{" "}
              <span className="text-stone-400 font-normal">/ €{product.wholesaleEur}</span>
            </span>
          </div>
          <div className="text-right">
            <span className="block text-stone-400 text-[11px]">Fatturato</span>
            <span className="font-semibold text-stone-900">
              €{Math.round(product.realizedRevenueEur).toLocaleString("it-IT")}
            </span>
          </div>
        </div>

        {/* Size chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1">
          {sizeKeys.map((sz) => {
            const ord = product.sizesOrdered[sz] || 0;
            const rec = product.sizesReceived[sz] || 0;
            const sold = product.sizesSold[sz] || 0;
            const rem = Math.max(0, rec - sold);
            const depleted = rec > 0 && rem === 0;
            return (
              <span
                key={sz}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono-tabular ${
                  depleted
                    ? "bg-rose-50 text-rose-800 border border-rose-200 line-through"
                    : sold > 0
                      ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                      : rec > 0
                        ? "bg-stone-100 text-stone-700"
                        : "bg-stone-50 text-stone-400 border border-dashed border-stone-200"
                }`}
                title={`Taglia ${sz}: ${sold} venduti / ${rec} ricevuti / ${ord} ordinati`}
              >
                {sz}:{sold}/{rec || ord}
              </span>
            );
          })}
        </div>

        {/* Footer PO */}
        <div className="mt-auto pt-2.5 mt-2 border-t border-stone-100 text-[10px] text-stone-400 flex items-center justify-between font-mono-tabular">
          <span className="truncate">{product.poNumbers.map((po) => `PO ${po}`).join(", ")}</span>
          {isNotDelivered && (
            <span className="inline-flex items-center gap-1 text-stone-500 shrink-0">
              <Clock className="h-3 w-3" /> In attesa
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
