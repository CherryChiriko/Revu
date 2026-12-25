import React from "react";

// Columns over time. `label` is the full text of a column (tooltip and screen readers),
// each segment's `ratio` is its share of the chart height.
export function ColumnChart({ columns, activeTheme }) {
  return (
    <ul className="flex items-end gap-1 md:gap-2 h-44 md:h-56">
      {columns.map(({ key, label, value, tick, segments }) => (
        <li
          key={key}
          title={label}
          className={`${activeTheme.text.secondary} flex-1 min-w-0 h-full flex flex-col gap-1 text-center text-[10px] md:text-xs whitespace-nowrap`}
        >
          <span className="sr-only">{label}</span>
          <span aria-hidden="true" className="h-4 leading-4">
            {value}
          </span>
          <div
            aria-hidden="true"
            className={`flex-1 min-h-0 rounded md:rounded-lg flex flex-col justify-end gap-0.5 overflow-hidden ${activeTheme.background.canvas}`}
          >
            {segments
              .filter((segment) => segment.ratio > 0)
              .map((segment) => (
                <div
                  key={segment.colorClass}
                  className={`rounded-t min-h-[2px] ${segment.colorClass}`}
                  style={{ height: `${segment.ratio * 100}%` }}
                />
              ))}
          </div>
          <span aria-hidden="true">{tick}</span>
        </li>
      ))}
    </ul>
  );
}
