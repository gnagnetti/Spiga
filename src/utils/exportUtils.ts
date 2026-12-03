import { MergedProduct, OrderItem } from "../types";

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportPerformanceCsv(
  products: MergedProduct[],
  filename = "spiga_fw26_sellout_performance.csv",
) {
  const headers = [
    "Modello",
    "Codice Modello",
    "Colore",
    "Categoria",
    "Tessuto",
    "PO",
    "Collezione",
    "Ordinati (pz)",
    "Ricevuti (pz)",
    "Venduti (pz)",
    "Giacenza Negozio (pz)",
    "Da Ricevere (pz)",
    "Sell-Out su Ricevuto (%)",
    "Sell-Out su Ordinato (%)",
    "Prezzo Wholesale Unit (EUR)",
    "Prezzo Retail (EUR)",
    "Totale Wholesale Netto (EUR)",
    "Fatturato Retail Realizzato (EUR)",
    "Potenziale Retail (EUR)",
  ];

  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = products.map((p) =>
    [
      escape(p.styleName),
      escape(p.styleNumber),
      escape(p.colorCode || p.color),
      escape(p.silhouette),
      escape(p.fabrication),
      escape(p.poNumbers.join(", ")),
      escape(p.linesheets.join(", ")),
      p.unitsOrdered,
      p.unitsReceived,
      p.unitsSold,
      p.stockInStore,
      p.pendingDelivery,
      p.sellOutPct.toFixed(1),
      p.sellOutOnOrderedPct.toFixed(1),
      p.wholesaleEur.toFixed(2),
      p.suggRetailEur.toFixed(2),
      p.totalWholesaleEur.toFixed(2),
      p.realizedRevenueEur.toFixed(2),
      p.totalRetailEur.toFixed(2),
    ].join(","),
  );

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  downloadBlob(csvContent, filename, "text/csv;charset=utf-8;");
}

export function exportConsolidatedOrdersCsv(
  orders: OrderItem[],
  filename = "spiga_fw26_ordini_joor.csv",
) {
  const headers = [
    "PO Number",
    "Collezione",
    "Start Ship",
    "Complete Ship",
    "Style Name",
    "Style Number",
    "Color",
    "Silhouette",
    "Fabrication",
    "Wholesale Unit (EUR)",
    "Sugg. Retail (EUR)",
    "Units Ordered",
    "Extended Wholesale Net (EUR)",
    "Extended Retail (EUR)",
    "Sizes Breakdown",
    "Status",
  ];

  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = orders.map((o) => {
    const sizeStr = Object.entries(o.sizes)
      .map(([sz, q]) => `${sz}:${q}`)
      .join(" | ");
    return [
      escape(o.poNumber),
      escape(o.linesheet),
      escape(o.startShip),
      escape(o.completeShip),
      escape(o.styleName),
      escape(o.styleNumber),
      escape(o.colorCode || o.color),
      escape(o.silhouette),
      escape(o.fabrication),
      o.wholesaleEur.toFixed(2),
      o.suggRetailEur.toFixed(2),
      o.unitsOrdered,
      o.extendedWholesaleEur.toFixed(2),
      o.extendedRetailEur.toFixed(2),
      escape(sizeStr),
      escape(o.status),
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  downloadBlob(csvContent, filename, "text/csv;charset=utf-8;");
}

export function triggerPrintReport() {
  window.print();
}
