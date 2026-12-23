"use client";

import { type FormEvent, type ReactNode, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const isEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
/** A full web address, adding https:// when that is all that is missing. Null when it cannot be one. */
export function webAddress(s: string) {
  if (!s || /^https?:\/\/\S+$/i.test(s)) return s;
  return /^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(s) ? `https://${s}` : null;
}

/** What is wrong, and the field to go to. */
export type Problem = { say: string; field?: string };

/** Sends a form as JSON. Whatever was typed stays in place if the send fails. */
export function useSend<T extends object>({ url, read, check, failed, on }: {
  url: string; read: (f: FormData) => T; check: (d: T) => Problem | null; failed: string;
  on?: (step: "start" | "invalid" | "submit" | "sent" | "error", d?: T) => void;
}) {
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [problem, setProblem] = useState<Problem | null>(null);
  const started = useRef(false);
  const form = {
    noValidate: true,
    onFocus: () => { if (!started.current) { started.current = true; on?.("start"); } },
    onSubmit: async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const el = e.currentTarget, d = read(new FormData(el)), bad = check(d);
      setProblem(bad);
      if (bad) {
        on?.("invalid");
        if (bad.field) el.querySelector<HTMLElement>(`[name="${bad.field}"]`)?.focus();
        return;
      }
      on?.("submit");
      setState("sending");
      try {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
        if (!r.ok) throw new Error(String(r.status));
        setState("sent");
        on?.("sent", d);
      } catch {
        setProblem({ say: failed });
        setState("ready");
        on?.("error");
      }
    },
  };
  return { state, problem, form, reset: () => { setState("ready"); setProblem(null); } };
}
export const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

const box = "border-input bg-white text-lg shadow-none placeholder:text-[#6b6860] md:text-lg";
type FieldProps = { name: string; label: ReactNode; hint?: ReactNode; optional?: boolean; problem?: Problem | null; className?: string };

function Labelled({ id, label, hint, optional, className, children }: Omit<FieldProps, "name" | "problem"> & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold">{label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      <div className="mt-2">{children}</div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[15px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
export function Field({ name, label, hint, optional, problem, className, ...rest }: FieldProps & Omit<React.ComponentProps<"input">, "name">) {
  const id = useId();
  return (
    <Labelled {...{ id, label, hint, optional, className }}>
      <Input id={id} name={name} aria-describedby={hint ? `${id}-hint` : undefined} aria-invalid={problem?.field === name || undefined} className={cn("h-12 rounded-[10px] px-4", box)} {...rest} />
    </Labelled>
  );
}
export function Area({ name, label, hint, optional, problem, className, ...rest }: FieldProps & Omit<React.ComponentProps<"textarea">, "name">) {
  const id = useId();
  return (
    <Labelled {...{ id, label, hint, optional, className }}>
      <textarea id={id} name={name} rows={4} aria-describedby={hint ? `${id}-hint` : undefined} aria-invalid={problem?.field === name || undefined}
        className={cn("w-full rounded-[10px] border px-4 py-3 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive", box)} {...rest} />
    </Labelled>
  );
}

/** Tap one, or with `many` as many as fit. Real radios and checkboxes underneath. */
export function Choices({ name, label, hint, options, many, value, onChange, problem }: {
  name: string; label: string; hint?: string; options: readonly (readonly [value: string, label: string])[]; many?: boolean; value?: string; onChange?: (v: string) => void; problem?: Problem | null;
}) {
  return (
    <fieldset aria-invalid={problem?.field === name || undefined}>
      <legend className="font-semibold">{label}{hint && <span className="font-normal text-muted-foreground"> ({hint})</span>}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center rounded-[10px] border border-input bg-white px-4 py-2 font-medium transition-colors hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
            <input type={many ? "checkbox" : "radio"} name={name} value={v} className="sr-only" {...(value !== undefined ? { checked: value === v, onChange: () => onChange?.(v) } : {})} />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A field people never see. Whatever fills it in is not a person. */
export const Trap = () => <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px]" />;

export function SendRow({ state, problem, label, note }: { state: string; problem: Problem | null; label: string; note: string }) {
  return (
    <div>
      <p role="alert" className={cn("mb-4 font-semibold text-loss", !problem && "hidden")}>{problem?.say}</p>
      <Button type="submit" disabled={state === "sending"} className="h-13 rounded-[10px] px-7 text-lg font-semibold">{state === "sending" ? "Sending" : label}</Button>
      <p className="mt-3 max-w-[60ch] text-[15px] text-muted-foreground">{note}</p>
    </div>
  );
}
