import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useGoogle } from "../context/GoogleContext";

const ExportModal = ({ isOpen, onClose, onExportSuccess, extractedResults = [] }) => {
  const {
    spreadsheets,
    sheets,
    headers,
    selectedColumns,
    selectedSpreadsheet,
    selectedSheet,
    loadSpreadsheets,
    loadSheets,
    loadHeaders,
    toggleColumn,
    exportData,
  } = useGoogle();
  const [isExporting, setIsExporting] = useState(false);

  const normalizedSpreadsheets = useMemo(
    () =>
      (Array.isArray(spreadsheets) ? spreadsheets : []).map((item) => ({
        id: item?.id || item?.spreadsheetId || item?.spreadSheetId || "",
        name: item?.name || item?.title || item?.spreadsheetName || "Untitled Spreadsheet",
      })),
    [spreadsheets],
  );

  const normalizedSheets = useMemo(
    () =>
      (Array.isArray(sheets) ? sheets : []).map((item) => ({
        name:
          (typeof item === "string" && item) ||
          item?.title ||
          item?.name ||
          item?.sheetName ||
          "Sheet",
        id: item?.sheetId || item?.id || "",
      })),
    [sheets],
  );

  const exportRows = useMemo(
    () =>
      (Array.isArray(extractedResults) ? extractedResults : []).map((item) =>
        item?.data && typeof item.data === "object" ? item.data : {},
      ),
    [extractedResults],
  );

  const toStringRecord = (record) => {
    const source = record && typeof record === "object" ? record : {};
    return Object.fromEntries(
      Object.entries(source).map(([key, value]) => [
        key,
        value === null || value === undefined ? "" : String(value),
      ]),
    );
  };

  const customScrollClass =
    "overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#6b7280_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-500/70";

  useEffect(() => {
    if (!isOpen) return;
    loadSpreadsheets();
  }, [isOpen, loadSpreadsheets]);

  const handleSpreadsheetSelect = async (spreadsheetId) => {
    if (!spreadsheetId) return;
    await loadSheets(spreadsheetId);
  };

  const handleSheetSelect = async (sheetName) => {
    if (!sheetName) return;
    await loadHeaders(sheetName);
  };

  const handleExport = async () => {
    if (!selectedSpreadsheet) {
      toast.error("Select a spreadsheet first", { duration: 2000 });
      return;
    }
    if (!selectedSheet) {
      toast.error("Select a sheet first", { duration: 2000 });
      return;
    }
    if (!selectedColumns.length) {
      toast.error("Select at least one column", { duration: 2000 });
      return;
    }
    if (!exportRows.length) {
      toast.error("No extracted data to export", { duration: 2000 });
      return;
    }

    setIsExporting(true);
    try {
      let exportedCount = 0;

      for (let index = 0; index < exportRows.length; index += 1) {
        const row = toStringRecord(exportRows[index]);
        const result = await exportData(row);
        if (!result?.success) {
          toast.error(
            `Export failed at row ${index + 1}: ${result?.error || "Unknown error"}`,
            { duration: 4000 },
          );
          return;
        }
        exportedCount += 1;
      }

      toast.success(`Exported ${exportedCount} row(s) to Google Sheet`, { duration: 2200 });
      if (typeof onExportSuccess === "function") {
        onExportSuccess();
      }
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-3xl border border-white/20 bg-[#1f2937]/90 backdrop-blur-[4px] shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-bold text-white">Export To Google Sheet</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-300 hover:text-white text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 max-h-[calc(90vh-72px)] ${customScrollClass}`}>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
            <h3 className="text-base font-semibold text-white">Sheets</h3>
            <p className="text-xs text-gray-400">Choose spreadsheet</p>

            <div className={`flex flex-col gap-2 max-h-[58vh] ${customScrollClass}`}>
              {normalizedSpreadsheets.map((sheetItem, index) => {
                const isSelected = selectedSpreadsheet === sheetItem.id;
                return (
                  <button
                    key={`${sheetItem.id || sheetItem.name}-${index}`}
                    type="button"
                    onClick={() => handleSpreadsheetSelect(sheetItem.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-white/40 bg-white/15"
                        : "border-white/15 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <svg
                        className="w-8 h-8 text-gray-300 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12h6m-6 4h6M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z"
                        />
                      </svg>
                      <div className="min-w-0">
                        <p className="text-sm text-gray-200 truncate">{sheetItem.name}</p>
                        <p className="text-xs text-gray-400 truncate">{sheetItem.id}</p>
                      </div>
                    </div>
                  </button>
                );
              })}

              {normalizedSpreadsheets.length === 0 && (
                <p className="text-xs text-gray-400">No spreadsheets found.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-4">
            <div>
              <h3 className="text-base font-semibold text-white">Data</h3>
              <p className="text-xs text-gray-400">Choose columns and export extracted data</p>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0f172a]/40 p-3">
              <p className="text-xs text-gray-400 mb-2">Sheet items</p>
              <div className={`flex flex-col gap-2 max-h-36 ${customScrollClass}`}>
                {normalizedSheets.map((sheetItem, index) => {
                  const isSelected = selectedSheet === sheetItem.name;
                  return (
                    <button
                      key={`${sheetItem.name}-${index}`}
                      type="button"
                      onClick={() => handleSheetSelect(sheetItem.name)}
                      className={`w-full rounded-lg border px-3 py-2 text-left inline-flex items-center justify-between ${
                        isSelected
                          ? "border-white/40 bg-white/15"
                          : "border-white/15 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-gray-200 truncate">{sheetItem.name}</p>
                        <p className="text-xs text-gray-400 truncate">{sheetItem.id || "sheet"}</p>
                      </div>
                      {isSelected && (
                        <svg
                          className="w-4 h-4 text-green-300 ml-2"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}
                {normalizedSheets.length === 0 && (
                  <p className="text-xs text-gray-400">Select a spreadsheet to load sheets.</p>
                )}
              </div>
            </div>

            <div className={`rounded-lg border border-white/10 bg-[#0f172a]/60 p-3 max-h-44 ${customScrollClass}`}>
              <p className="text-xs text-gray-400 mb-2">Extracted preview</p>
              <pre className="text-xs text-gray-200 whitespace-pre-wrap break-all">
                {JSON.stringify(exportRows, null, 2)}
              </pre>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0f172a]/40 p-3">
              <p className="text-xs text-gray-400 mb-2">Select columns</p>
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 ${customScrollClass}`}>
                {headers.map((column) => {
                  const isSelected = selectedColumns.includes(column);
                  return (
                    <button
                      key={column}
                      type="button"
                      onClick={() => toggleColumn(column)}
                      className={`rounded-lg border px-3 py-2 text-left text-sm inline-flex items-center justify-between transition ${
                        isSelected
                          ? "border-green-400/50 bg-green-500/15 text-green-200"
                          : "border-white/15 bg-white/5 text-gray-200 hover:bg-white/10"
                      }`}
                    >
                      <span className="truncate pr-2">{column}</span>
                      {isSelected && (
                        <svg
                          className="w-4 h-4 text-green-300"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}
                {headers.length === 0 && (
                  <p className="text-xs text-gray-400">Select a sheet to load columns.</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="w-full font-raleway text-white bg-[#229f47] py-2 px-6 rounded-4xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? "EXPORTING..." : "Export To Sheet"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
