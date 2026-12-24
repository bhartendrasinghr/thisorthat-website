"use client";

import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { Area, Choices, Field, isEmail, SendRow, text, Trap, useSend } from "@/components/form";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/format";
import type { Person } from "@/lib/people";
import { cn } from "@/lib/utils";

const HELP = [["A full financial plan", "A full financial plan"], ["Starting to invest", "Starting to invest"], ["Retirement planning", "Retirement"], ["Kids' education", "Kids' education"], ["Portfolio review", "Portfolio review"], ["Insurance check", "Insurance check"], ["Tax planning", "Tax planning"], ["NRI money matters", "NRI money matters"], ["Something else", "Something else"]] as const;
const BANDS = ["Under ₹50 Cr", "₹50 to 250 Cr", "₹250 to 1,000 Cr", "Above ₹1,000 Cr"];
const GOALS = "goals";

function Face({ p, className }: { p: Person; className: string }) {
  return p.photo
    ? <img src={p.photo} alt="" loading="lazy" className={cn("rounded-xl bg-muted object-cover object-top", className)} />
    : <span aria-hidden className={cn("grid place-items-center rounded-xl bg-tint text-2xl font-bold", className)}>{p.first[0]}</span>;
}

function Talks({ p }: { p: Person }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const now = p.talks[at];
  if (!now) return <p className="text-muted-foreground">No episode with {p.first} yet.</p>;
  const play = (i: number) => { setAt(i); setPlaying(true); track("episode_play", { video_id: p.talks[i].id, surface: "introductions" }); };
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-foreground">
        {playing
          ? <iframe key={now.id} src={`https://www.youtube-nocookie.com/embed/${now.id}?autoplay=1&rel=0&playsinline=1`} title={now.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
          : (
            <button type="button" onClick={() => play(at)} aria-label={`Play: ${now.title}`} className="group size-full focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white">
              <img src={now.thumb} alt="" className="size-full object-cover" />
              <span aria-hidden className="absolute bottom-4 left-4 flex h-12 items-center gap-2 rounded-[10px] bg-white px-4 font-semibold group-hover:bg-tint"><Play className="size-5 fill-current" />Play episode {now.n}</span>
            </button>
          )}
      </div>
      <p className="mt-3 text-lg font-semibold">{now.title}</p>
      {p.talks.length > 1 && (
        <ul className="mt-3 border-t border-border">
          {p.talks.map((t, i) => i !== at && (
            <li key={t.id} className="border-b border-border"><button type="button" onClick={() => play(i)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left hover:text-primary"><Play aria-hidden className="size-4 shrink-0 text-primary" /><span className="num">Episode {t.n}: {t.title}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Ask({ p }: { p: Person | null }) {
  const thanks = useRef<HTMLDivElement>(null);
  const { state, problem, form } = useSend({
    url: "/api/lead",
    failed: "Could not send just now. Give it a minute and try again, your details are still filled in.",
    read: (f) => ({
      name: text(f, "name"), age: text(f, "age"), email: text(f, "email"), phone: text(f, "phone"), types: f.getAll("types").map(String), goals: text(f, "goals"),
      advisor: p?.name ?? "", consent: f.get("consent") === "on", website: String(f.get("website") ?? ""), page: "money-person",
    }),
    check: (d) => !d.name ? { say: "A name would help, even just your first.", field: "name" }
      : !d.types.length ? { say: "Tap at least one kind of help, so we know who fits you.", field: "types" }
      : !d.email && !d.phone ? { say: "Please add an email or mobile number so we can introduce you.", field: "email" }
      : d.email && !isEmail(d.email) ? { say: "That email does not look quite right.", field: "email" }
      : !d.consent ? { say: "Please tick the consent box. We only reach out if you say so.", field: "consent" } : null,
    // Only the step reached. No name, age or goal typed here ever goes to analytics.
    on: (step) => {
      if (step === "start") track("lead_start");
      if (step === "invalid") track("lead_invalid");
      if (step === "submit") track("lead_submit");
      if (step === "sent") track("generate_lead");
      if (step === "error") track("lead_error", { reason: "network" });
    },
  });
  useEffect(() => { if (state === "sent") { thanks.current?.focus(); thanks.current?.scrollIntoView({ block: "center" }); } }, [state]);

  if (state === "sent") return (
    <div ref={thanks} tabIndex={-1} className="outline-none">
      <h2 className="text-3xl font-bold tracking-tight">Got it. Your details are with us</h2>
      <p className="mt-3 text-lg">Expect a reply within a couple of days with the introduction, and nothing else. No lists, no spam, no selling your data.</p>
    </div>
  );
  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight">{p ? `Ask for an introduction to ${p.first}` : "Tell us your goals"}</h2>
      <form {...form} id="introduction-form" className="mt-7 space-y-6">
        <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <Field name="name" label="Your name" autoComplete="name" placeholder="First name is fine" problem={problem} />
          <Field name="age" label="Your age" optional inputMode="numeric" />
        </div>
        <Choices name="types" many label="What kind of help are you after?" hint="tap all that fit" options={HELP} problem={problem} />
        <Area name="goals" label="Your goals, in your own words" optional placeholder="Retire by 55, a home in 6 years, and I have no idea if my current SIPs are right." />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="email" label="Email" type="email" autoComplete="email" problem={problem} />
          <Field name="phone" label="Mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" />
        </div>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" className="mt-0.5 size-6 shrink-0 accent-primary" />
          <span>I'm happy to be contacted about this, and only this. My details go towards making the introduction, nothing else: no spam, no lists, no selling my data.</span>
        </label>
        <Trap />
        <SendRow state={state} problem={problem} label="Send my details" note="Your details go straight to us over a secure connection. We share them only with the person you are introduced to." />
      </form>
    </>
  );
}

export function Introductions({ people }: { people: Person[] }) {
  const [at, setAt] = useState<string | null>(null);
  const [band, setBand] = useState("all");
  const top = useRef<HTMLDivElement>(null);
  const known = useCallback((h: string) => h === GOALS || people.some((p) => p.slug === h), [people]);

  // The address holds who is open, so a person can be linked to and the back button works.
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1), next = known(h) ? h : null; setAt(next); if (next) requestAnimationFrame(() => { top.current?.scrollIntoView({ block: "start" }); top.current?.focus({ preventScroll: true }); }); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [known]);
  const back = () => { history.pushState(null, "", location.pathname + location.search); setAt(null); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); };

  const p = people.find((x) => x.slug === at) ?? null;
  const bands = BANDS.filter((b) => people.some((x) => x.assets === b));
  const list = people.filter((x) => band === "all" || x.assets === band);
  return (
    <div ref={top} tabIndex={-1} className="shell scroll-mt-28 pb-20 outline-none">
      {at ? (
        <>
          <Button variant="ghost" onClick={back} className="-ml-3 h-11 rounded-[10px] px-3 text-base font-semibold"><ArrowLeft className="size-5" />Everyone</Button>
          <div className="mt-5 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              {p ? (
                <>
                  <div className="flex items-center gap-5"><Face p={p} className="size-28 shrink-0" /><div><h2 className="text-3xl font-bold tracking-tight">{p.name}</h2><p className="mt-1 text-muted-foreground">{p.firm}</p></div></div>
                  <dl className="num mt-6 border-t border-border">
                    {[["Registered with AMFI as", p.sif ? "Mutual fund and SIF distributor" : "Mutual fund distributor"], ["ARN", p.reg], ["City", p.city], ["Assets they look after", p.assets], ["Families they serve", p.families]].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="flex flex-wrap justify-between gap-x-6 border-b border-border py-3"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
                    ))}
                  </dl>
                  <p className="mt-3 mb-8"><a href="https://www.amfiindia.com/locate-your-nearest-mutual-fund-distributor-details" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Check this ARN on AMFI</a></p>
                  <Talks key={p.slug} p={p} />
                </>
              ) : (
                <div className="rounded-xl bg-tint p-6 sm:p-8">
                  <h2 className="text-2xl font-bold tracking-tight">We suggest someone to talk to</h2>
                  <p className="mt-3 text-lg">Tell us what you are working towards. We read every request and introduce you to one registered person: an adviser if you want a full plan and are happy to pay a fee, or a distributor if you want help investing.</p>
                </div>
              )}
            </div>
            <div className="self-start rounded-xl border border-border p-5 sm:p-8"><Ask key={at} p={p} /></div>
          </div>
        </>
      ) : (
        <>
          {bands.length > 1 && <><p className="mb-2 font-semibold">Assets they look after</p><FilterRow label="Assets they look after" value={band} onChange={setBand} options={[{ key: "all", label: "Any", count: people.length }, ...bands.map((b) => ({ key: b, label: b, count: people.filter((x) => x.assets === b).length }))]} /></>}
          <ul className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
            {list.map((x) => (
              <li key={x.slug}>
                <a href={`#${x.slug}`} className="group grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-5 sm:block">
                  <Face p={x} className="aspect-square w-full" />
                  <div>
                  <h2 className="flex sm:mt-4 items-center justify-between gap-3 text-xl font-bold group-hover:text-primary">{x.name}<ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" /></h2>
                  <p className="mt-1 leading-snug text-muted-foreground">{x.firm}</p>
                  <p className="num mt-1 text-[15px] text-muted-foreground">{[x.city, x.reg].filter(Boolean).join(", ")}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-tint p-6 sm:p-8">
            <div><h2 className="text-2xl font-bold tracking-tight">Not sure who to talk to?</h2><p className="mt-1 text-lg">Tell us your goals and we'll introduce you to someone.</p></div>
            <Button asChild className="h-13 rounded-[10px] px-7 text-lg font-semibold"><a href={`#${GOALS}`}>Tell us your goals</a></Button>
          </div>
        </>
      )}
    </div>
  );
}
