import { useEffect, useMemo, useState } from "react";
import {
  BoutiqueInfo,
  FilterState,
  MergedProduct,
  OrderItem,
  ReconciliationSummary,
  SellOutRow,
  ViewMode,
} from "./types";
import { DEFAULT_BOUTIQUE_INFO, loadDefaultSpigaDatasets } from "./utils/spigaData";
import { Header } from "./components/Header";
import { KpiMetrics } from "./components/KpiMetrics";
import { FilterBar } from "./components/FilterBar";
import { ProductCard } from "./components/ProductCard";
import { TableView } from "./components/TableView";
import { SilhouetteBreakdown } from "./components/SilhouetteBreakdown";
import { SizeMatrixView } from "./components/SizeMatrixView";
import { PoComparisonView } from "./components/PoComparisonView";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { FileUploadModal } from "./components/FileUploadModal";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  silhouette: "all",
  linesheet: "all",
  performanceTier: "all",
  deliveryFilter: "all",
  sortBy: "soldDesc",
  poFilter: "all",
};

export default function App() {
  const [boutiqueInfo, setBoutiqueInfo] = useState<BoutiqueInfo>(DEFAULT_BOUTIQUE_INFO);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [sellOutRows, setSellOutRows] = useState<SellOutRow[]>([]);
  const [products, setProducts] = useState<MergedProduct[]>([]);
  const [excludedProducts, setExcludedProducts] = useState<MergedProduct[]>([]);
  const [summary, setSummary] = useState<ReconciliationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCustomDataset, setIsCustomDataset] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>("lookbook");
  const [selectedProduct, setSelectedProduct] = useState<MergedProduct | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const loadSpigaDefaults = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await loadDefaultSpigaDatasets();
      setOrders(data.orders);
      setSellOutRows(data.sellOutRows);
      setProducts(data.products);
      setExcludedProducts(data.excludedProducts);
      setBoutiqueInfo(data.boutiqueInfo);
      setSummary(data.summary);
      setIsCustomDataset(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Errore di caricamento CSV Spiga";
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSpigaDefaults();
  }, []);

  const allSilhouettes = useMemo(() => {
    const s = new Set<string>();
    products.forEach((p) => {
      if (p.silhouette) s.add(p.silhouette);
    });
    return Array.from(s).sort();
  }, [products]);

  const allPOs = useMemo(() => {
    const s = new Set<string>();
    products.forEach((p) => {
      p.poNumbers.forEach((po) => {
        if (po && po !== "Store Only") s.add(po);
      });
    });
    return Array.from(s).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (filters.search) {
          const q = filters.search.toLowerCase();
          const hit =
            p.styleName.toLowerCase().includes(q) ||
            p.styleNumber.toLowerCase().includes(q) ||
            p.colorCode.toLowerCase().includes(q) ||
            p.silhouette.toLowerCase().includes(q) ||
            p.fabrication.toLowerCase().includes(q);
          if (!hit) return false;
        }

        if (filters.silhouette !== "all" && p.silhouette !== filters.silhouette) {
          return false;
        }

        if (filters.poFilter !== "all" && !p.poNumbers.includes(filters.poFilter)) {
          return false;
        }

        if (filters.deliveryFilter === "received" && p.unitsReceived === 0) {
          return false;
        }
        if (filters.deliveryFilter === "pending" && p.pendingDelivery === 0) {
          return false;
        }
        if (filters.deliveryFilter === "soldOnly" && p.unitsSold === 0) {
          return false;
        }

        if (filters.performanceTier === "bestseller") {
          if (p.unitsReceived === 0 || p.sellOutPct < 70) return false;
        } else if (filters.performanceTier === "healthy") {
          if (p.unitsReceived === 0 || p.sellOutPct < 40 || p.sellOutPct >= 70) return false;
        } else if (filters.performanceTier === "slow") {
          if (p.unitsReceived === 0 || p.unitsSold === 0 || p.sellOutPct >= 40) return false;
        } else if (filters.performanceTier === "soldout") {
          if (p.unitsReceived === 0 || p.stockInStore > 0) return false;
        } else if (filters.performanceTier === "unsold") {
          if (p.unitsSold > 0) return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case "soldDesc":
            return (
              b.unitsSold - a.unitsSold ||
              b.sellOutPct - a.sellOutPct ||
              b.unitsReceived - a.unitsReceived
            );
          case "sellOutDesc":
            return b.sellOutPct - a.sellOutPct || b.unitsSold - a.unitsSold;
          case "sellOutAsc":
            return a.sellOutPct - b.sellOutPct || b.unitsReceived - a.unitsReceived;
          case "orderedDesc":
            return b.unitsOrdered - a.unitsOrdered;
          case "receivedDesc":
            return b.unitsReceived - a.unitsReceived || b.unitsSold - a.unitsSold;
          case "stockDesc":
            return b.stockInStore - a.stockInStore;
          case "revenueDesc":
            return b.realizedRevenueEur - a.realizedRevenueEur || b.unitsSold - a.unitsSold;
          case "nameAsc":
            return a.styleName.localeCompare(b.styleName);
          default:
            return b.unitsSold - a.unitsSold;
        }
      });
  }, [products, filters]);

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-stone-900 font-sans-clean selection:bg-amber-100 selection:text-amber-900">
      <Header
        boutiqueInfo={boutiqueInfo}
        products={products}
        orders={orders}
        onOpenUpload={() => setIsUploadOpen(true)}
        onResetToDefaults={loadSpigaDefaults}
        isCustomDataset={isCustomDataset}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 space-y-6">
        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-lg border border-stone-200 bg-white animate-pulse p-4"
                >
                  <div className="h-3 w-24 rounded bg-stone-200" />
                  <div className="mt-4 h-7 w-16 rounded bg-stone-200" />
                  <div className="mt-3 h-2 w-full rounded bg-stone-100" />
                </div>
              ))}
            </div>
            <div className="h-24 rounded-lg border border-stone-200 bg-white animate-pulse" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-lg border border-stone-200 bg-white animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center max-w-lg mx-auto my-12">
            <h2 className="font-serif-luxury text-2xl font-semibold text-stone-900">
              Errore nel caricamento dati Spiga
            </h2>
            <p className="mt-2 text-xs text-rose-700">{loadError}</p>
            <button
              type="button"
              onClick={loadSpigaDefaults}
              className="mt-4 rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 transition cursor-pointer"
            >
              Riprova caricamento
            </button>
          </div>
        ) : (
          <>
            <KpiMetrics
              products={products}
              orders={orders}
              rawJoorOrdered={summary?.rawJoorOrdered}
            />

            <FilterBar
              filters={filters}
              onFilterChange={setFilters}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              allSilhouettes={allSilhouettes}
              allPOs={allPOs}
              resultCount={filteredProducts.length}
              totalCount={products.length}
            />

            {viewMode === "lookbook" && filteredProducts.length > 0 && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onSelect={setSelectedProduct} />
                ))}
              </div>
            )}

            {viewMode === "table" && filteredProducts.length > 0 && (
              <TableView products={filteredProducts} onSelect={setSelectedProduct} />
            )}

            {viewMode === "categories" && (
              <SilhouetteBreakdown
                products={products}
                onSelectSilhouette={(sil) => {
                  setFilters((prev) => ({ ...prev, silhouette: sil }));
                  setViewMode("lookbook");
                }}
              />
            )}

            {viewMode === "sizes" && filteredProducts.length > 0 && (
              <SizeMatrixView products={filteredProducts} onSelect={setSelectedProduct} />
            )}

            {viewMode === "linesheets" && (
              <PoComparisonView
                orders={orders}
                products={products}
                excludedProducts={excludedProducts}
                onSelectPo={(po) => {
                  setFilters((prev) => ({ ...prev, poFilter: po }));
                  setViewMode("lookbook");
                }}
              />
            )}

            {filteredProducts.length === 0 &&
              viewMode !== "categories" &&
              viewMode !== "linesheets" && (
                <div className="rounded-lg border border-dashed border-stone-300 bg-white p-12 text-center">
                  <h3 className="font-serif-luxury text-lg font-semibold text-stone-800">
                    Nessun modello trovato con i filtri selezionati
                  </h3>
                  <p className="mt-1 text-xs text-stone-500">
                    Modifica i parametri di ricerca o azzera i filtri per visualizzare l'intero
                    assortimento Spiga FW26.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="mt-4 rounded bg-stone-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-stone-800 transition cursor-pointer"
                  >
                    Azzera Filtri
                  </button>
                </div>
              )}

            {summary && (
              <footer className="border-t border-stone-200 pt-4 pb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400 tabular-nums">
                <span>
                  {boutiqueInfo.name} · {boutiqueInfo.location} · {boutiqueInfo.orderSeason}
                </span>
                <span>
                  Riconciliazione: {summary.matchedSellOutRows}/{summary.sellOutRows} righe sell-out
                  abbinate a {summary.distinctSkus} SKU ({summary.distinctStyles} modelli ·{" "}
                  {summary.totalReceived}/{summary.totalOrdered} pz consegnati)
                </span>
              </footer>
            )}
          </>
        )}
      </main>

      <ProductDetailModal
        product={selectedProduct}
        allProducts={products}
        onSelectProduct={setSelectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <FileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        currentOrders={orders}
        currentSellOutRows={sellOutRows}
        onDataApplied={(payload) => {
          setOrders(payload.orders);
          setSellOutRows(payload.sellOutRows);
          setProducts(payload.products);
          setExcludedProducts(payload.excludedProducts);
          if (Object.keys(payload.boutiqueInfo).length > 0) {
            setBoutiqueInfo((prev) => ({ ...prev, ...payload.boutiqueInfo }));
          }
          setSummary(payload.summary);
          setIsCustomDataset(payload.isCustom);
        }}
        onResetToDefaults={loadSpigaDefaults}
      />
    </div>
  );
}
