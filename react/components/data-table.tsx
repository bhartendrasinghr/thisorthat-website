"use client";

import {
  createColumnHelper, createPaginatedRowModel, createSortedRowModel, rowPaginationFeature, rowSortingFeature, tableFeatures, useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE = 25;
const features = tableFeatures({
  rowSortingFeature, rowPaginationFeature,
  sortedRowModel: createSortedRowModel(), paginatedRowModel: createPaginatedRowModel(),
});

export type Column<T> = { id: string; label: string; value: (row: T) => string | number | null; cell?: (row: T) => ReactNode; /** Left out on a phone, where only the figures that matter most fit. */ wide?: boolean };

/** A long table that sorts by any heading and grows 25 rows at a time. The first column names the row. */
export function DataTable<T extends object>({ rows, columns, sortBy, label, noun, empty }: {
  rows: T[]; columns: Column<T>[]; sortBy: string; label: string; noun: string; empty: string;
}) {
  const [sorting, setSorting] = useState([{ id: sortBy, desc: true }]);
  const [shown, setShown] = useState({ rows, size: PAGE });
  const size = shown.rows === rows ? shown.size : PAGE;
  const defs = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>();
    return helper.columns(columns.map((c) => helper.accessor((r) => c.value(r) ?? undefined, {
      id: c.id, sortUndefined: "last" as const, sortDescFirst: c.id !== columns[0].id,
      sortFn: (a, b, id) => {
        const x = a.getValue<string | number>(id), y = b.getValue<string | number>(id);
        return typeof x === "string" && typeof y === "string" ? x.localeCompare(y, "en-IN") : x < y ? -1 : x > y ? 1 : 0;
      },
    })));
  }, [columns]);
  const table = useTable({
    features, columns: defs, data: rows, enableSortingRemoval: false, enableMultiSort: false,
    state: { sorting, pagination: { pageIndex: 0, pageSize: size } }, onSortingChange: setSorting,
  });
  const visible = table.getRowModel().rows;
  return (
    <div>
      <p className="num text-[15px] text-muted-foreground" aria-live="polite">{rows.length} {noun}{rows.length === 1 ? "" : "s"}</p>
      {rows.length === 0 ? <p className="border-t border-border py-10 text-lg">{empty}</p> : (
        <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
          <table className="num w-full text-right sm:min-w-[820px]">
            <thead>
              {table.getHeaderGroups().map((g) => (
                <tr key={g.id}>
                  {g.headers.map((h, i) => {
                    const dir = h.column.getIsSorted();
                    return (
                      <th key={h.id} scope="col" aria-sort={dir ? (dir === "asc" ? "ascending" : "descending") : "none"}
                        className={cn("border-b border-foreground/25 pr-4 align-bottom last:pr-0", !i && "text-left", columns[i].wide && "hidden sm:table-cell")}>
                        <button type="button" onClick={() => h.column.toggleSorting()}
                          className={cn("inline-flex min-h-11 items-center gap-1 text-right text-[15px] font-semibold hover:text-primary", dir ? "text-foreground" : "text-muted-foreground", i > 0 && "flex-row-reverse")}>
                          {columns[i].label}
                          {dir === "asc" ? <ArrowUp aria-hidden className="size-4" /> : dir ? <ArrowDown aria-hidden className="size-4" /> : null}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="hover:bg-muted">
                  {columns.map((c, i) => {
                    const body = c.cell ? c.cell(r.original) : c.value(r.original);
                    return i
                      ? <td key={c.id} className={cn("border-b border-border py-3 pr-4 whitespace-nowrap last:pr-0", c.wide && "hidden sm:table-cell")}>{body}</td>
                      : <th key={c.id} scope="row" className="border-b border-border py-3 pr-4 text-left font-semibold">{body}</th>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > size && (
        <Button type="button" variant="outline" className="mt-6 h-12 px-6 text-base" onClick={() => setShown({ rows, size: size + PAGE })}>
          Show {Math.min(PAGE, rows.length - size)} more
        </Button>
      )}
    </div>
  );
}

/** A percentage that always carries its sign, coloured for direction. */
export function Move({ value, text }: { value: number | null; text: string }) {
  return <span className={cn(value != null && (value < 0 ? "text-loss" : "text-gainink"))}>{text}</span>;
}
