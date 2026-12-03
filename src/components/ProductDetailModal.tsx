import React, { useEffect, useState } from "react";
import { MergedProduct } from "../types";
import { FALLBACK_FASHION_IMAGE, sortSizes } from "../utils/spigaData";
import { exportPerformanceCsv } from "../utils/exportUtils";
import {
  X,
  Download,
  ExternalLink,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Tag,
} from "lucide-react";

interface ProductDetailModalProps {
  product: MergedProduct | null;
  allProducts: MergedProduct[];
  onSelectProduct: (product: MergedProduct) => void;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts,
  onSelectProduct,
  onClose,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const isSoldOut = product.unitsReceived > 0 && product.stockInStore === 0;
  const isHighVelocity = product.unitsReceived > 0 && product.sellOutPct >= 70;

  const sizeKeys = sortSizes(
    Array.from(
      new Set([
        ...Object.keys(product.sizesOrdered),
        ...Object.keys(product.sizesReceived),
        ...Object.keys(product.sizesSold),
      ]),
    ),
  );

  const sumSizesOrdered = sizeKeys.reduce((a, sz) => a + (product.sizesOrdered[sz] || 0), 0);
  const sumSizesReceived = sizeKeys.reduce((a, sz) => a + (product.sizesReceived[sz] || 0), 0);
  const sumSizesSold = sizeKeys.reduce((a, sz) => a + (product.sizesSold[sz] || 0), 0);
  const dataConsistent =
    sumSizesOrdered === product.unitsOrdered &&
    sumSizesReceived === product.unitsReceived &&
    sumSizesSold === product.unitsSold &&
    sizeKeys.every((sz) => (product.sizesSold[sz] || 0) <= (product.sizesReceived[sz] || 0));

  const markup =
    product.wholesaleEur > 0
      ? (product.suggRetailEur / product.wholesaleEur).toFixed(2)
      : "—";

  const siblingColors = allProducts.filter(
    (p) => p.styleClean === product.styleClean && p.id !== product.id,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
          aria-label="Chiudi finestra"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Left Column: Image & Specs */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
              <img
                src={imgError ? FALLBACK_FASHION_IMAGE : product.image}
                alt={product.styleName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute top-3 left-3 rounded bg-white/95 px-2.5 py-1 text-xs font-medium text-stone-800 border border-stone-200">
                {product.silhouette}
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-3.5 text-xs space-y-1.5">
              {product.fabrication && (
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase">Composizione</span>
                  <span className="font-medium text-stone-800">{product.fabrication}</span>
                </div>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                {product.countryOfOrigin && (
                  <div className="inline-flex items-center gap-1 text-stone-600">
                    <Globe className="h-3.5 w-3.5 text-stone-400" />
                    <span>Origine: {product.countryOfOrigin}</span>
                  </div>
                )}
                {product.styleTags && (
                  <div className="inline-flex items-center gap-1 text-stone-600">
                    <Tag className="h-3.5 w-3.5 text-stone-400" />
                    <span>{product.styleTags}</span>
                  </div>
                )}
              </div>
              {product.storeUrl && (
                <div className="pt-1.5">
                  <a
                    href={product.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-amber-900 font-medium hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Vedi su LuisaSpagnoli.com</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Analytics */}
          <div className="md:col-span-7 flex flex-col">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-mono-tabular">
                <span>#{product.styleNumber}</span>
                <span>·</span>
                <span>{product.linesheets.join(", ")}</span>
              </div>
              <h2 className="mt-1 font-serif-luxury text-3xl font-semibold text-stone-900 tracking-wide">
                {product.styleName}
              </h2>
              <p className="text-sm text-stone-600 font-medium">{product.colorCode}</p>
            </div>

            {/* Performance Summary Box */}
            <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Performance Store Spiga
                </span>
                <span
                  className={`font-mono-tabular text-sm font-bold px-2.5 py-0.5 rounded ${
                    isSoldOut
                      ? "bg-rose-100 text-rose-900"
                      : isHighVelocity
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-white border border-stone-200 text-stone-900"
                  }`}
                >
                  {product.unitsReceived > 0
                    ? `${product.sellOutPct.toFixed(1)}% su ricevuto (${product.sellOutOnOrderedPct.toFixed(1)}% su ord.)`
                    : "In attesa di consegna"}
                </span>
              </div>

              <div className="mt-2.5 h-2 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${isHighVelocity ? "bg-emerald-600" : "bg-stone-800"}`}
                  style={{ width: `${Math.min(100, product.sellOutPct)}%` }}
                />
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs tabular-nums">
                <div className="rounded bg-white border border-stone-200 p-2">
                  <span className="block text-[10px] text-stone-400 uppercase">Ordinati</span>
                  <span className="font-mono-tabular text-base font-semibold text-stone-900">
                    {product.unitsOrdered}
                  </span>
                </div>
                <div className="rounded bg-white border border-stone-200 p-2">
                  <span className="block text-[10px] text-stone-400 uppercase">Ricevuti</span>
                  <span className="font-mono-tabular text-base font-semibold text-stone-900">
                    {product.unitsReceived}
                  </span>
                </div>
                <div className="rounded bg-white border border-stone-200 p-2">
                  <span className="block text-[10px] text-stone-400 uppercase">Venduti</span>
                  <span className="font-mono-tabular text-base font-semibold text-emerald-800">
                    {product.unitsSold}
                  </span>
                </div>
                <div className="rounded bg-white border border-stone-200 p-2">
                  <span className="block text-[10px] text-stone-400 uppercase">Giacenza</span>
                  <span className="font-mono-tabular text-base font-semibold text-stone-900">
                    {product.stockInStore}
                  </span>
                </div>
              </div>
            </div>

            {/* Consistency check */}
            <div
              className={`mt-2.5 rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                dataConsistent
                  ? "border border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              {dataConsistent ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    Verifica taglie coerente: {sumSizesSold} venduti / {sumSizesReceived} ricevuti /{" "}
                    {sumSizesOrdered} ordinati.
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    Verifica dati: controllare discrepanza tra quantità ricevute e vendute per taglia.
                  </span>
                </>
              )}
            </div>

            {/* Size Breakdown Grid */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Dettaglio per Taglia
              </h4>
              <div className="mt-2.5 grid grid-cols-3 sm:grid-cols-4 gap-2 text-center text-xs tabular-nums">
                {sizeKeys.map((sz) => {
                  const ord = product.sizesOrdered[sz] || 0;
                  const rec = product.sizesReceived[sz] || 0;
                  const sld = product.sizesSold[sz] || 0;
                  const rem = Math.max(0, rec - sld);
                  const depleted = rec > 0 && rem === 0;

                  return (
                    <div
                      key={sz}
                      className={`rounded-lg border p-2 ${
                        depleted
                          ? "border-rose-200 bg-rose-50/70 text-rose-900"
                          : sld > 0
                            ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
                            : rec > 0
                              ? "border-stone-200 bg-white text-stone-700"
                              : "border-dashed border-stone-200 bg-stone-50 text-stone-500"
                      }`}
                    >
                      <span className="block font-mono-tabular font-bold text-xs">
                        Taglia {sz}
                      </span>
                      <span className="block mt-1 text-[11px]">
                        Vend: <strong>{sld}</strong> / Ric: <strong>{rec}</strong>
                      </span>
                      <span className="block text-[10px] text-stone-400">
                        Ord: {ord} · Stock: {rem}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financial Metrics */}
            <div className="mt-5 border-t border-stone-100 pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Metriche Economiche (EUR)
              </h4>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5 text-xs tabular-nums">
                <div className="rounded-lg border border-stone-200 p-2.5 bg-stone-50/50">
                  <span className="block text-stone-400 text-[10px] uppercase">Wholesale Unit</span>
                  <span className="font-mono-tabular font-semibold text-stone-900 text-sm">
                    €{product.wholesaleEur.toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-stone-400">
                    Tot. netto: €{Math.round(product.totalWholesaleEur).toLocaleString("it-IT")}
                  </span>
                </div>
                <div className="rounded-lg border border-stone-200 p-2.5 bg-stone-50/50">
                  <span className="block text-stone-400 text-[10px] uppercase">Retail Listino</span>
                  <span className="font-mono-tabular font-semibold text-stone-900 text-sm">
                    €{product.suggRetailEur.toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-emerald-800 font-medium">
                    Markup {markup}×
                  </span>
                </div>
                <div className="rounded-lg border border-stone-200 p-2.5 bg-stone-50/50">
                  <span className="block text-stone-400 text-[10px] uppercase">
                    Fatturato Realizzato
                  </span>
                  <span className="font-mono-tabular font-semibold text-stone-900 text-sm">
                    €{Math.round(product.realizedRevenueEur).toLocaleString("it-IT")}
                  </span>
                  <span className="block text-[10px] text-stone-400">
                    su €{Math.round(product.totalRetailEur).toLocaleString("it-IT")} max
                  </span>
                </div>
              </div>
            </div>

            {/* Sibling Colorways */}
            {siblingColors.length > 0 && (
              <div className="mt-5 border-t border-stone-100 pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Altre Varianti Colore di {product.styleName}
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {siblingColors.map((sib) => (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() => onSelectProduct(sib)}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs hover:border-stone-400 hover:bg-white transition cursor-pointer"
                    >
                      <span className="font-medium text-stone-800">{sib.colorCode}</span>
                      <span className="font-mono-tabular text-[11px] text-emerald-800 font-semibold">
                        {sib.unitsSold}/{sib.unitsReceived || sib.unitsOrdered} pz
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Origin PO */}
            <div className="mt-4 border-t border-stone-100 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
              <div className="flex items-center gap-1.5 font-mono-tabular">
                <ShoppingBag className="h-4 w-4 text-stone-400" />
                <span>PO: {product.poNumbers.join(", ")}</span>
                {product.startShip && <span>· Ship: {product.startShip}</span>}
              </div>
              {product.pendingDelivery > 0 && (
                <span className="text-amber-800 font-medium tabular-nums">
                  {product.pendingDelivery} pz ancora da ricevere
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-6 flex justify-end gap-2 border-t border-stone-200 pt-4">
          <button
            type="button"
            onClick={() =>
              exportPerformanceCsv(
                [product],
                `spiga_${product.styleClean}_${product.colorShortCode}.csv`,
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Esporta SKU CSV
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
};
