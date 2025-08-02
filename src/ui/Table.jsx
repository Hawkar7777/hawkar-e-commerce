// Table.jsx
import React from "react";
import { FaSort } from "react-icons/fa";

export default function Table({ columns, data, renderActions, renderCell }) {
  return (
    <div className="overflow-x-auto rounded-xl shadow-lg border border-blue-200 bg-white">
      <table className="min-w-full divide-y divide-blue-200">
        <thead className="bg-blue-600">
          <tr>
            {columns.map((col) => (
              <th
                key={col.accessor || col.label}
                scope="col"
                className="sticky top-0 z-20 px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wide select-none bg-blue-600"
              >
                <div className="flex items-center space-x-1">
                  <span>{col.label}</span>
                  <FaSort className="text-blue-200 hover:text-white transition-colors duration-150" />
                </div>
              </th>
            ))}
            {renderActions && (
              <th
                scope="col"
                className="sticky top-0 z-20 px-6 py-4 text-center text-sm font-semibold text-white uppercase tracking-wide select-none bg-blue-600"
              >
                Actions
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-blue-50">
          {(!data || data.length === 0) && (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="px-6 py-8 text-center text-gray-500 italic"
              >
                No data available.
              </td>
            </tr>
          )}

          {data?.map((row, idx) => (
            <tr
              key={idx}
              className={`${
                idx % 2 === 0 ? "bg-white" : "bg-blue-50"
              } hover:bg-blue-100 hover:shadow-sm transition-all duration-200`}
            >
              {columns.map((col, i) => (
                <td
                  key={i}
                  className="px-6 py-4 align-middle text-gray-700 whitespace-nowrap"
                >
                  {col.accessor ? (
                    renderCell ? (
                      renderCell(row, col.accessor)
                    ) : col.accessor === "image_url" ? (
                      <img
                        src={row[col.accessor]}
                        alt={row.name || "image"}
                        className="h-20 w-28 object-cover rounded-md border border-blue-200"
                      />
                    ) : (
                      row[col.accessor]
                    )
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              ))}

              {renderActions && (
                <td className="px-6 py-4 text-center whitespace-nowrap">
                  {renderActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
