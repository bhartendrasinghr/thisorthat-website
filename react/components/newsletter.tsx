"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { track } from "@/lib/format";

const BAD = "That address looks incomplete, have another look.";
const FAILED = "That did not go through. Try again in a moment.";

/** The weekly email. Only the outcome is recorded in analytics, never the address. */
export function Newsletter({ page }: { page: string }) {
  const [state, setState] = useState<"ready" | "sending" | "done">("ready");
  const [note, setNote] = useState("");
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setNote(BAD);
      track("newsletter_error", { reason: "malformed" });
      (e.currentTarget.elements.namedItem("email") as HTMLInputElement).focus();
      return;
    }
    track("newsletter_submit");
    setNote("");
    setState("sending");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, page, website: String(data.get("website") ?? "") }) });
      const d: { ok?: boolean; error?: string } = await r.json().catch(() => ({ ok: r.ok }));
      if (d.ok) { setState("done"); track("newsletter_signup"); return; }
      setNote(d.error === "email" ? BAD : FAILED);
      track("newsletter_error", { reason: d.error || "rejected" });
    } catch {
      setNote(FAILED);
      track("newsletter_error", { reason: "network" });
    }
    setState("ready");
  };
  return (
    <section className="border-t border-border bg-muted">
      <div className="shell grid gap-8 py-16 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-3xl leading-tight font-bold tracking-tight">One idea about money, every week</h2>
          <p className="mt-3 text-muted-foreground">A short essay on money and behaviour, and first word when a new tool is ready.</p>
        </div>
        <div>
          {state === "done" ? <p role="status" className="text-xl font-bold">You are on the list. Look out for the first one.</p> : (
            <form onSubmit={send} noValidate>
              <label htmlFor="nl-email" className="font-semibold">Your email address</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <Input id="nl-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-describedby="nl-note" aria-invalid={note === BAD || undefined} className="h-12 bg-white text-lg shadow-none md:text-lg" />
                <Button type="submit" disabled={state === "sending"} className="h-12 px-6 text-base font-semibold">{state === "sending" ? "Sending" : "Send it to me"}</Button>
              </div>
              <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px]" />
              <p id="nl-note" role="status" className="mt-2 text-[15px] text-muted-foreground">{note || "One email a week. Leave whenever you like."}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
