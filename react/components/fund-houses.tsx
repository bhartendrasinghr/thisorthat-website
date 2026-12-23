"use client";

import { type Column, DataTable, Move } from "@/components/data-table";
import { inr, signed } from "@/lib/format";

type House = { k: string; aaum: number; share: number; qoq: number | null };
const columns: Column<House>[] = [
  { id: "name", label: "Fund house", value: (r) => r.k.replace(/ Mutual Fund/, "") },
  { id: "assets", label: "Average assets, ₹ crore", value: (r) => r.aaum, cell: (r) => inr(r.aaum) },
  { id: "share", label: "Share of the industry", wide: true, value: (r) => r.share, cell: (r) => (r.share < 0.01 ? "Under 0.01%" : `${r.share.toFixed(2)}%`) },
  { id: "change", label: "On the quarter", wide: true, value: (r) => r.qoq, cell: (r) => (r.qoq == null ? <span className="text-muted-foreground">New</span> : <Move value={r.qoq} text={signed(r.qoq)} />) },
];
export const FundHouses = ({ rows }: { rows: House[] }) => <DataTable rows={rows} columns={columns} sortBy="assets" label="Fund houses" noun="fund house" empty="" />;
