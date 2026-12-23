import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchBox({ id, label, placeholder, value, onChange }: { id: string; label: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="grow">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <div className="relative mt-2">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input id={id} type="search" autoComplete="off" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 bg-white pl-12 text-lg shadow-none md:text-lg" />
      </div>
    </div>
  );
}
