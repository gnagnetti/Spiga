import React from "react";
import { FilterState, ViewMode } from "../types";
import {
  Search,
  LayoutGrid,
  Table as TableIcon,
  BarChart3,
  Ruler,
  PackageCheck,
} from "lucide-react";

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  allSilhouettes: string[];
  allPOs: string[];
  resultCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  viewMode,
  onViewModeChange,
  allSilhouettes,
  allPOs,
  resultCount,
  totalCount,
}) => {
  return (
    <div className="no-print space-y-3 rounded-lg border border-stone-200 bg-white p-3 sm:p-4">
      {/* Top Row: View Switcher & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-md bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => onViewModeChange("lookbook")}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "lookbook"
                ? "bg-white text-stone-900 border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Galleria Modelli</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "table"
                ? "bg-white text-stone-900 border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            <span>Tabella</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange("categories")}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "categories"
                ? "bg-white text-stone-900 border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Categorie</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange("sizes")}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "sizes"
                ? "bg-white text-stone-900 border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>Matrice Taglie</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange("linesheets")}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "linesheets"
                ? "bg-white text-stone-900 border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <PackageCheck className="h-3.5 w-3.5" />
            <span>Ordini (PO)</span>
          </button>
        </div>

        <div className="relative min-w-[260px] flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            placeholder="Cerca modello, #codice, colore, tessuto o categoria…"
            className="w-full rounded border border-stone-200 bg-stone-50/60 py-1.5 pl-9 pr-7 text-xs text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:bg-white focus:outline-hidden"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, search: "" })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
              aria-label="Cancella ricerca"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Granular Filters & Sorting */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-stone-100 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-stone-500">Categoria:</span>
            <select
              value={filters.silhouette}
              onChange={(e) => onFilterChange({ ...filters, silhouette: e.target.value })}
              className="rounded border border-stone-200 bg-white py-1 px-2 text-xs text-stone-800 focus:border-stone-400 focus:outline-hidden"
            >
              <option value="all">Tutte ({allSilhouettes.length})</option>
              {allSilhouettes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-stone-500">Sell-Out:</span>
            <select
              value={filters.performanceTier}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  performanceTier: e.target.value as FilterState["performanceTier"],
                })
              }
              className="rounded border border-stone-200 bg-white py-1 px-2 text-xs text-stone-800 focus:border-stone-400 focus:outline-hidden"
            >
              <option value="all">Tutte le fasce</option>
              <option value="bestseller">Best Seller (≥70%)</option>
              <option value="healthy">Stabili (40–69%)</option>
              <option value="slow">Lenti (&lt;40% con vendite)</option>
              <option value="soldout">Sold Out (100%)</option>
              <option value="unsold">0 vendite</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-stone-500">Stato Negozio:</span>
            <select
              value={filters.deliveryFilter}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  deliveryFilter: e.target.value as FilterState["deliveryFilter"],
                })
              }
              className="rounded border border-stone-200 bg-white py-1 px-2 text-xs text-stone-800 focus:border-stone-400 focus:outline-hidden"
            >
              <option value="all">Tutto il catalogo</option>
              <option value="received">Ricevuti in negozio</option>
              <option value="soldOnly">Con vendite &gt; 0</option>
              <option value="pending">Non ancora ricevuti</option>
            </select>
          </div>

          {allPOs.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-stone-500">Ordine PO:</span>
              <select
                value={filters.poFilter}
                onChange={(e) => onFilterChange({ ...filters, poFilter: e.target.value })}
                className="rounded border border-stone-200 bg-white py-1 px-2 text-xs text-stone-800 focus:border-stone-400 focus:outline-hidden"
              >
                <option value="all">Tutti i PO</option>
                {allPOs.map((po) => (
                  <option key={po} value={po}>
                    PO #{po}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-stone-500">Ordina per:</span>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  sortBy: e.target.value as FilterState["sortBy"],
                })
              }
              className="rounded border border-stone-200 bg-white py-1 px-2 text-xs font-medium text-stone-800 focus:border-stone-400 focus:outline-hidden"
            >
              <option value="soldDesc">Pezzi Venduti (↓)</option>
              <option value="sellOutDesc">Sell-Out % (↓)</option>
              <option value="revenueDesc">Fatturato Realizzato (€)</option>
              <option value="receivedDesc">Pezzi Ricevuti (↓)</option>
              <option value="orderedDesc">Pezzi Ordinati (↓)</option>
              <option value="stockDesc">Giacenza Negozio (↓)</option>
              <option value="nameAsc">Nome Modello (A → Z)</option>
              <option value="sellOutAsc">Sell-Out % (↑)</option>
            </select>
          </div>
          <span className="text-stone-300">|</span>
          <span className="text-stone-500 tabular-nums">
            <strong className="text-stone-900">{resultCount}</strong> su {totalCount} SKU
          </span>
        </div>
      </div>
    </div>
  );
};
