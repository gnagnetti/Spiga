import React from "react";
import { BoutiqueInfo, MergedProduct, OrderItem } from "../types";
import { Upload, FileSpreadsheet, Download, Printer, RotateCcw } from "lucide-react";
import {
  exportConsolidatedOrdersCsv,
  exportPerformanceCsv,
  triggerPrintReport,
} from "../utils/exportUtils";

interface HeaderProps {
  boutiqueInfo: BoutiqueInfo;
  products: MergedProduct[];
  orders: OrderItem[];
  onOpenUpload: () => void;
  onResetToDefaults: () => void;
  isCustomDataset: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  boutiqueInfo,
  products,
  orders,
  onOpenUpload,
  onResetToDefaults,
  isCustomDataset,
}) => {
  return (
    <header className="border-b border-stone-200 bg-white px-4 py-4 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif-luxury text-2xl tracking-wider uppercase text-stone-900 sm:text-3xl font-semibold">
              Luisa Spagnoli
            </h1>
            <span className="text-stone-300 font-light text-xl">|</span>
            <span className="text-xs uppercase tracking-[0.18em] text-amber-900 font-semibold">
              Spiga Store Performance · FW26
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-stone-900 bg-amber-50/70 border border-amber-200/80 px-2 py-0.5 rounded">
              <span className="text-[10px] uppercase tracking-wider text-amber-900 font-bold">
                Cliente:
              </span>
              <span>{boutiqueInfo.name}</span>
            </span>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <span className="text-stone-700 font-medium">{boutiqueInfo.location}</span>
            {boutiqueInfo.customerId && (
              <>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="font-mono-tabular text-[11px] text-stone-600">
                  Cust ID: {boutiqueInfo.customerId}
                </span>
              </>
            )}
            {boutiqueInfo.representative && (
              <>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="text-stone-600">Buyer: {boutiqueInfo.representative}</span>
              </>
            )}
            <span aria-hidden="true" className="text-stone-300 hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline-flex items-center font-mono-tabular text-[11px] text-amber-950 bg-stone-50 border border-stone-200 px-2 py-0.5 rounded">
              Sell-Out % = (Venduti ÷ Ricevuti) × 100
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 rounded border border-stone-900 bg-stone-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Aggiorna CSV / Excel</span>
          </button>

          <button
            type="button"
            onClick={() => exportPerformanceCsv(products)}
            disabled={products.length === 0}
            className="inline-flex items-center gap-1.5 rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 transition hover:bg-stone-50 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            title="Esporta report completo Sell-In + Sell-Out"
          >
            <Download className="h-3.5 w-3.5 text-stone-600" />
            <span>Report CSV</span>
          </button>

          <button
            type="button"
            onClick={() => exportConsolidatedOrdersCsv(orders)}
            disabled={orders.length === 0}
            className="inline-flex items-center gap-1.5 rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            title="Esporta riepilogo ordini JOOR"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-stone-500" />
            <span className="hidden sm:inline">Ordini CSV</span>
          </button>

          <button
            type="button"
            onClick={triggerPrintReport}
            className="inline-flex items-center gap-1.5 rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50 whitespace-nowrap cursor-pointer"
            title="Stampa o salva in PDF"
          >
            <Printer className="h-3.5 w-3.5 text-stone-600" />
            <span>Stampa PDF</span>
          </button>

          {isCustomDataset && (
            <button
              type="button"
              onClick={onResetToDefaults}
              className="inline-flex items-center gap-1 rounded border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap cursor-pointer"
              title="Ripristina i file originali Spiga FW26"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ripristina</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
