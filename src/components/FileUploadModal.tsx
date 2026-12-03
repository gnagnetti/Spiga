import React, { useState } from "react";
import { BoutiqueInfo, MergedProduct, OrderItem, ReconciliationSummary, SellOutRow } from "../types";
import {
  DEFAULT_SELL_IN_URL,
  DEFAULT_SELL_OUT_URL,
  mergeSellInAndSellOut,
  parseSellInRows,
  parseSellOutRows,
  readSpreadsheetOrCsvRows,
} from "../utils/spigaData";
import {
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentOrders: OrderItem[];
  currentSellOutRows: SellOutRow[];
  onDataApplied: (payload: {
    orders: OrderItem[];
    sellOutRows: SellOutRow[];
    products: MergedProduct[];
    excludedProducts: MergedProduct[];
    boutiqueInfo: Partial<BoutiqueInfo>;
    summary: ReconciliationSummary;
    isCustom: boolean;
  }) => void;
  onResetToDefaults: () => Promise<void>;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  currentOrders,
  currentSellOutRows,
  onDataApplied,
  onResetToDefaults,
}) => {
  const [sellInFile, setSellInFile] = useState<File | null>(null);
  const [sellOutFile, setSellOutFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProcess = async () => {
    if (!sellInFile && !sellOutFile) {
      setErrorMsg("Seleziona almeno un file Sell-In o Sell-Out (.csv o .xlsx).");
      return;
    }

    setProcessing(true);
    setErrorMsg(null);

    try {
      let nextOrders = currentOrders;
      let nextInfo: Partial<BoutiqueInfo> = {};
      let nextSellOut = currentSellOutRows;

      if (sellInFile) {
        const rows = await readSpreadsheetOrCsvRows(sellInFile);
        const parsed = parseSellInRows(rows);
        if (parsed.orders.length === 0) {
          throw new Error(`Nessuna riga ordine valida trovata in ${sellInFile.name}`);
        }
        nextOrders = parsed.orders;
        nextInfo = parsed.boutiqueInfo;
      }

      if (sellOutFile) {
        const rows = await readSpreadsheetOrCsvRows(sellOutFile);
        const parsed = parseSellOutRows(rows);
        if (parsed.length === 0) {
          throw new Error(`Nessuna riga sell-out valida trovata in ${sellOutFile.name}`);
        }
        nextSellOut = parsed;
      }

      const { products, excludedProducts, summary } = mergeSellInAndSellOut(
        nextOrders,
        nextSellOut,
      );
      onDataApplied({
        orders: nextOrders,
        sellOutRows: nextSellOut,
        products,
        excludedProducts,
        boutiqueInfo: nextInfo,
        summary,
        isCustom: true,
      });
      setSellInFile(null);
      setSellOutFile(null);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Errore durante la lettura del file";
      setErrorMsg(message);
    } finally {
      setProcessing(false);
    }
  };

  const handleRestoreDefaults = async () => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      await onResetToDefaults();
      setSellInFile(null);
      setSellOutFile(null);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Impossibile ripristinare i file";
      setErrorMsg(message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
          aria-label="Chiudi"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif-luxury text-xl font-semibold text-stone-900">
              Aggiorna Dati Sell-In & Sell-Out
            </h2>
            <p className="text-xs text-stone-500">
              Carica un file aggiornato (CSV o Excel) mantenendo l'altro dataset attivo
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {/* Sell-In File Input */}
          <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-900">
                1. File Sell-In Ordini JOOR (opzionale)
              </span>
              <span className="font-mono-tabular text-[10px] text-stone-400">
                export.csv / .xlsx
              </span>
            </div>
            <p className="mt-1 text-[11px] text-stone-500">
              Attivo: <span className="font-mono-tabular">{DEFAULT_SELL_IN_URL.split("/").pop()}</span>
            </p>
            <div className="mt-3 flex items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer">
                <FileSpreadsheet className="h-3.5 w-3.5 text-stone-600" />
                <span>{sellInFile ? sellInFile.name : "Scegli file Sell-In…"}</span>
                <input
                  type="file"
                  accept=".csv,.tsv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    setSellInFile(e.target.files?.[0] || null);
                    setErrorMsg(null);
                  }}
                />
              </label>
              {sellInFile && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Pronto
                </span>
              )}
            </div>
          </div>

          {/* Sell-Out File Input */}
          <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-900">
                2. File Sell-Out Negozio Spiga (opzionale)
              </span>
              <span className="font-mono-tabular text-[10px] text-stone-400">
                luisa_spagnoli_*.csv / .xlsx
              </span>
            </div>
            <p className="mt-1 text-[11px] text-stone-500">
              Attivo: <span className="font-mono-tabular">{DEFAULT_SELL_OUT_URL.split("/").pop()}</span>
            </p>
            <div className="mt-3 flex items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer">
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                <span>{sellOutFile ? sellOutFile.name : "Scegli file Sell-Out…"}</span>
                <input
                  type="file"
                  accept=".csv,.tsv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    setSellOutFile(e.target.files?.[0] || null);
                    setErrorMsg(null);
                  }}
                />
              </label>
              {sellOutFile && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Pronto
                </span>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            disabled={processing}
            className="inline-flex items-center gap-1.5 rounded border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 transition cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ripristina CSV originali Spiga</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="button"
              onClick={handleProcess}
              disabled={processing || (!sellInFile && !sellOutFile)}
              className="rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 transition cursor-pointer disabled:opacity-40"
            >
              {processing ? "Elaborazione…" : "Applica Dati"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
