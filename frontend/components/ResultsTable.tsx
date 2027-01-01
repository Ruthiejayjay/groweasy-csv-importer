import { ImportResult } from "@/lib/types";

interface ResultsTableProps {
  result: ImportResult;
}

export default function ResultsTable({ result }: ResultsTableProps) {
  const columns = result.columns;

  return (
    <div className="space-y-5">
      {/* AI Summary Banner */}
      <div className="rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300">
            {result.aiSummary.detectedDomain}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Processed in {(result.durationMs / 1000).toFixed(2)}s
          </span>
        </div>
        <p className="text-sm text-gray-800 dark:text-gray-200 mt-2">
          {result.aiSummary.summary}
        </p>
        {result.aiSummary.issuesDetected.length > 0 && (
          <ul className="mt-2 list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
            {result.aiSummary.issuesDetected.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {result.totalImported}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Cleaned &amp; Imported
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {result.cellsCleaned}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Cells Normalized
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {result.totalSkipped}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Skipped
          </div>
        </div>
      </div>

      {/* Dynamic Table */}
      <div className="overflow-auto max-h-[480px] border border-gray-200 dark:border-gray-800 rounded-lg">
        <table className="min-w-full text-sm whitespace-nowrap">
          <thead className="sticky top-0 bg-white dark:bg-gray-900 z-10">
            <tr>
              <th className="text-left font-semibold text-gray-500 dark:text-gray-400 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800">
                Row
              </th>
              <th className="text-left font-semibold text-gray-500 dark:text-gray-400 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800">
                Status
              </th>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className="text-left font-semibold text-gray-500 dark:text-gray-400 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800"
                >
                  {c.label}
                </th>
              ))}
              {result.totalSkipped > 0 && (
                <th className="text-left font-semibold text-gray-500 dark:text-gray-400 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800">
                  Reason
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {result.imported.map((item) => (
              <tr
                key={`imp-${item.row}`}
                className="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-gray-400">
                  {item.row}
                </td>
                <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                    Imported
                  </span>
                </td>
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    {item.data[c.key] ?? ""}
                  </td>
                ))}
                {result.totalSkipped > 0 && (
                  <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800" />
                )}
              </tr>
            ))}
            {result.skipped.map((item) => (
              <tr
                key={`skip-${item.row}`}
                className="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-gray-400">
                  {item.row}
                </td>
                <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400">
                    Skipped
                  </span>
                </td>
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-gray-400"
                  >
                    —
                  </td>
                ))}
                <td className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-red-600 dark:text-red-400">
                  {item.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}