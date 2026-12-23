"use client";

import { AnimatePresence, m, domMax, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Dices, Link2, Play, Shuffle } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUESTIONS } from "@/lib/ask-questions";
import { track } from "@/lib/format";
import { cn } from "@/lib/utils";

/** One thing a guest said: words, seconds, video, guest, and the page for its episode. */
type Moment = { q: string; h: number; t: number; v: string; g: string; s: string; tp: string[]; k: string };
type Kind = "match" | "near" | "none" | "vague";
type Search = {
  build: (m: Moment[]) => unknown;
  search: (index: unknown, q: string) => { kind: Kind; hits: { m: Moment }[] };
};
declare global { interface Window { AskSearch?: Search } }

type Result = { kind: Kind | "surprise" | "shared"; asked: string; moments: Moment[]; id: number };

const SLIPS = 9;
const TILT = [-2.2, 1.4, -0.8, 2.4, -1.6, 0.9, -2.6, 1.8, -1.1];
const clock = (t: number) => {
  const p = (n: number) => String(n).padStart(2, "0");
  const [h, min, s] = [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60];
  return h ? `${h}:${p(min)}:${p(s)}` : `${min}:${p(s)}`;
};
const shuffled = <T,>(list: readonly T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Links carry the moment only, never the question someone typed. */
const momentHash = (x: Moment) => `#${x.v}.${x.t}`;
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

function handedOver() {
  try {
    const typed = sessionStorage.getItem("ask-q");
    sessionStorage.removeItem("ask-q");
    return typed;
  } catch { return null; }
}

function loadSearch() {
  if (window.AskSearch) return Promise.resolve(window.AskSearch);
  return new Promise<Search>((ok, fail) => {
    const s = document.createElement("script");
    s.src = "/ask-search.js";
    s.onload = () => (window.AskSearch ? ok(window.AskSearch) : fail(new Error("search")));
    s.onerror = () => fail(new Error("search"));
    document.head.append(s);
  });
}

/** Types sample questions into the empty box, one after another. */
function useTypedHint(active: boolean) {
  const still = useReducedMotion();
  const [text, setText] = useState(QUESTIONS[0]);
  useEffect(() => {
    if (!active || still) return;
    let [which, at, hold] = [0, QUESTIONS[0].length, 28];
    const timer = setInterval(() => {
      if (hold > 0) { hold--; return; }
      if (at > QUESTIONS[which].length) at = QUESTIONS[which].length;
      at++;
      if (at > QUESTIONS[which].length) { which = (which + 1) % QUESTIONS.length; at = 0; }
      setText(QUESTIONS[which].slice(0, at) || " ");
      if (at === QUESTIONS[which].length) hold = 38;
    }, 55);
    return () => clearInterval(timer);
  }, [active, still]);
  return text;
}

/** The video's picture until someone presses play, then the video itself from that second. */
function Screen({ moment, episode, playing, onPlay }: { moment: Moment; episode: string; playing: boolean; onPlay: () => void }) {
  const [src, setSrc] = useState(`https://i.ytimg.com/vi/${moment.v}/maxresdefault.jpg`);
  const small = () => setSrc(`https://i.ytimg.com/vi/${moment.v}/hqdefault.jpg`);
  if (playing) {
    return (
      <iframe className="aspect-video w-full rounded-[10px] bg-black" title={`${moment.g}, ${episode}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
        src={`https://www.youtube-nocookie.com/embed/${moment.v}?start=${moment.t}&autoplay=1&playsinline=1&rel=0`} />
    );
  }
  return (
    <button type="button" onClick={onPlay} aria-label={`Play ${moment.g} from ${clock(moment.t)}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-[10px] bg-[#2b2820] outline-offset-4 focus-visible:outline-3 focus-visible:outline-marigold">
      <img src={src} alt="" draggable={false} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        onError={(e) => { if (src.includes("maxres")) small(); else e.currentTarget.style.visibility = "hidden"; }}
        onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) small(); }} />
      <span className="absolute inset-x-0 bottom-0 flex p-3 sm:p-4">
        <span className="num flex min-h-12 items-center gap-2.5 rounded-[10px] bg-marigold px-4 text-[17px] font-bold text-[#1a1813] transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95">
          <Play aria-hidden className="size-4 fill-current" />Play from {clock(moment.t)}
        </span>
      </span>
    </button>
  );
}

/** The quote arrives word by word, the way captions do. */
function Spoken({ text }: { text: string }) {
  const words = text.split(/\s+/);
  const gap = Math.min(0.045, 1.4 / words.length);
  const size = words.length > 38 ? "text-[19px] sm:text-[21px]" : words.length > 20 ? "text-[21px] sm:text-2xl" : "text-2xl sm:text-[30px]";
  return (
    <blockquote className={cn("leading-[1.35] font-semibold tracking-[-0.012em] text-white [overflow-wrap:anywhere]", size)}>
      <span className="sr-only">{`“${text}”`}</span>
      <span aria-hidden>
        {"“"}
        {words.map((w, i) => (
          <m.span key={i} initial={{ opacity: 0.16 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 + i * gap, duration: 0.28 }}>
            {w}{i < words.length - 1 ? " " : ""}
          </m.span>
        ))}
        {"”"}
      </span>
    </blockquote>
  );
}

function Stage({ result, roles, episodes, onSurprise }: {
  result: Result; roles: Record<string, string>; episodes: Record<string, [number, string]>; onSurprise: () => void;
}) {
  const list = result.moments;
  const [[at, way], setAt] = useState<[number, number]>([0, 1]);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [touch, setTouch] = useState(false);
  const now = list[at];
  const [n, title] = episodes[now.v];
  useEffect(() => setTouch(matchMedia("(pointer: coarse)").matches), []);

  const go = (to: number, dir: number) => { setAt([(to + list.length) % list.length, dir]); setPlaying(false); setCopied(false); };
  const keys = (e: KeyboardEvent) => {
    if (list.length < 2) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1, 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1, -1); }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname + momentHash(now));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* clipboard blocked */ }
  };

  return (
    <div onKeyDown={keys}>
      <div className="relative">
        {/* the rest of the pile */}
        {list.length > 2 && <div aria-hidden className="absolute inset-x-6 -bottom-4 h-16 rotate-[-1.2deg] rounded-xl bg-[#ffe08a]" />}
        {list.length > 1 && <div aria-hidden className="absolute inset-x-3 -bottom-2 h-16 rotate-[0.8deg] rounded-xl bg-marigold" />}
        <div className="relative overflow-hidden rounded-xl bg-[#1a1813]">
          <AnimatePresence mode="popLayout" initial={false} custom={way}>
            <m.article key={`${now.v}-${now.t}-${at}`} custom={way}
              variants={{
                enter: (d: number) => ({ x: d * 90, opacity: 0, rotate: d * 1.5 }),
                here: { x: 0, opacity: 1, rotate: 0 },
                leave: (d: number) => ({ x: d * -140, opacity: 0, rotate: d * -3 }),
              }}
              initial="enter" animate="here" exit="leave" transition={{ type: "spring", stiffness: 320, damping: 32 }}
              drag={touch && list.length > 1 ? "x" : false} dragSnapToOrigin dragElastic={0.5} dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 70 || Math.abs(i.velocity.x) > 500) go(at + (i.offset.x < 0 ? 1 : -1), i.offset.x < 0 ? 1 : -1); }}
              className="grid touch-pan-y gap-6 bg-[#1a1813] p-4 sm:p-6 lg:grid-cols-[6fr_5fr] lg:gap-10 lg:p-8">
              <Screen key={`${now.v}.${now.t}`} moment={now} episode={title} playing={playing}
                onPlay={() => { setPlaying(true); track("episode_play", { video_id: now.v, surface: "ask" }); }} />
              <div className="flex flex-col justify-between gap-6 px-1 pb-1 lg:min-h-[320px] lg:px-0">
                <Spoken text={now.q} />
                <div>
                  <p className="text-lg font-bold text-marigold">{now.g}</p>
                  {roles[now.g] && <p className="text-[15px] text-[#c9c3b5]">{roles[now.g]}</p>}
                  <a href={`/${now.s}`} className="mt-2 inline-block text-[15px] text-[#c9c3b5] underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marigold">
                    Episode {n}: {title}
                  </a>
                </div>
              </div>
            </m.article>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-9 flex flex-wrap items-center gap-2">
        {list.length > 1 && (
          <>
            <Button variant="outline" onClick={() => go(at - 1, -1)} aria-label="Previous answer" className="size-12 rounded-[10px] border-input shadow-none"><ArrowLeft className="size-5" /></Button>
            <Button onClick={() => go(at + 1, 1)} className="h-12 rounded-[10px] px-5 text-base font-semibold">Next answer<ArrowRight className="size-5" /></Button>
            <span className="num px-2 text-muted-foreground" aria-live="polite">{at + 1} of {list.length}</span>
          </>
        )}
        {list.length === 1 && (
          <Button onClick={onSurprise} className="h-12 rounded-[10px] px-5 text-base font-semibold"><Dices className="size-5" />Another surprise</Button>
        )}
        <Button variant="outline" onClick={copy} className="h-12 rounded-[10px] border-input px-4 text-base font-semibold shadow-none sm:ml-auto">
          {copied ? <Check className="size-5" /> : <Link2 className="size-5" />}{copied ? "Link copied" : "Copy link to this moment"}
        </Button>
      </div>

      {list.length > 1 && (
        <div className="mt-10">
          <h3 className="text-xl font-bold tracking-tight">Who said what</h3>
          <ol className="mt-3 border-t border-border">
            {list.map((x, i) => (
              <li key={i} className="border-b border-border">
                <button type="button" onClick={() => go(i, i >= at ? 1 : -1)} aria-current={i === at ? "true" : undefined}
                  className={cn("relative grid w-full gap-x-6 py-3.5 pl-4 text-left transition-colors hover:bg-muted sm:grid-cols-[200px_1fr_auto]", i === at && "bg-[#fff8e1]")}>
                  {i === at && <m.span layoutId="ask-here" aria-hidden className="absolute inset-y-0 left-0 w-1 bg-marigold" />}
                  <span className="font-semibold">{x.g}</span>
                  <span className="line-clamp-2 text-muted-foreground sm:line-clamp-1">{x.q}</span>
                  <span className="num hidden pr-3 text-muted-foreground sm:block">{clock(x.t)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const HEAD: Record<Result["kind"], (r: Result) => [string, string]> = {
  match: (r) => [
    r.moments.length === 1 ? `${r.moments[0].g} spoke about this` : `${count(new Set(r.moments.map((x) => x.g)).size, "guest")}, ${count(r.moments.length, "answer")}`,
    `You asked: ${r.asked}`,
  ],
  near: (r) => ["No guest has answered exactly this", `You asked: ${r.asked} These are the closest moments we found.`],
  none: (r) => ["No guest has covered this one yet", `You asked: ${r.asked} We would rather say so than show you something unrelated.`],
  vague: () => ["Tell us a little more", "Name the topic you have in mind, such as SIP, home loan, gold or retirement."],
  surprise: (r) => ["Here is one you did not ask for", `Something ${r.moments[0].g} said on the show.`],
  shared: (r) => ["Someone shared this moment", `Something ${r.moments[0].g} said on the show.`],
};

export function AskTheShow({ episodes }: { episodes: Record<string, [number, string]> }) {
  const [data, setData] = useState<{ moments: Moment[]; roles: Record<string, string>; search: Search; index: unknown } | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [slips, setSlips] = useState<string[]>(QUESTIONS.slice(0, SLIPS));
  const [result, setResult] = useState<Result | null>(null);
  const [rolls, setRolls] = useState(0);
  const waiting = useRef<string | null>(null);
  const seen = useRef(new Set<Moment>());
  const heading = useRef<HTMLHeadingElement>(null);
  const area = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const hint = useTypedHint(!q && !focused);

  useEffect(() => {
    let off = false;
    const json = (u: string) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
    Promise.all([json("/ask-data.json"), json("/ask-guests.json"), loadSearch()]).then(([all, roles, search]) => {
      if (off) return;
      const moments = (all as Moment[]).filter((x) => episodes[x.v]);
      setData({ moments, roles, search, index: search.build(moments) });
      const shared = moments.find((x) => momentHash(x) === location.hash);
      if (shared) { setResult({ kind: "shared", asked: "", moments: [shared], id: Date.now() }); return; }
      // A question typed on the homepage. It is handed over in this tab only, never in the address.
      const typed = handedOver();
      if (typed) { setQ(typed); waiting.current = typed; }
    }).catch(() => { if (!off) setFailed(true); });
    return () => { off = true; };
  }, [episodes]);

  const show = useCallback((r: Omit<Result, "id">) => {
    setResult({ ...r, id: Date.now() });
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      area.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }, []);

  const ask = useCallback((text: string) => {
    const asked = text.trim();
    if (!asked) { field.current?.focus(); return; }
    if (!data) { waiting.current = asked; return; }
    const r = data.search.search(data.index, asked);
    show({ kind: r.kind, asked: /[?.!]$/.test(asked) ? asked : `${asked}.`, moments: r.hits.map((h) => h.m) });
    // The kind of answer only. The question itself never leaves the page.
    track("ask_answer", { kind: r.kind, results: r.hits.length });
  }, [data, show]);

  useEffect(() => { if (data && waiting.current) { const w = waiting.current; waiting.current = null; ask(w); } }, [data, ask]);

  const surprise = () => {
    if (!data) return;
    setRolls((n) => n + 1);
    let pool = data.moments.filter((x) => !seen.current.has(x) && x.q.length > 60 && x.q.length < 240);
    if (!pool.length) { seen.current.clear(); pool = data.moments; }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    seen.current.add(pick);
    setQ("");
    show({ kind: "surprise", asked: "", moments: [pick] });
    track("ask_surprise");
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(q); };
  const head = result && HEAD[result.kind](result);

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <section className="overflow-hidden bg-[#fff0c2]">
          <div className="shell pt-12 pb-14 sm:pt-16 sm:pb-20">
            <h1 className="max-w-[11ch] text-[clamp(48px,9.5vw,112px)] leading-[0.94] font-bold tracking-[-0.045em]">What’s your money worry?</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-[#3d3a32] sm:text-xl">
              You’re not the only one with it. Type it here and hear what guests on our show said about it, from that exact minute.
            </p>

            <form onSubmit={submit} role="search" className="mt-8 max-w-[860px]">
              <label htmlFor="ask-q" className="font-semibold">Your question, in English or Hinglish</label>
              <div className="mt-2 grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_auto_auto]">
                <Input ref={field} id="ask-q" type="search" value={q} maxLength={200} autoComplete="off" enterKeyHint="search" placeholder={hint}
                  onChange={(e) => setQ(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                  className="col-span-2 h-16 rounded-[10px] border-[#1a1813] bg-white px-5 text-lg shadow-none sm:col-span-1 md:text-xl" />
                <Button type="submit" className="h-14 rounded-[10px] px-8 text-lg font-semibold sm:h-16">Ask</Button>
                <Button type="button" variant="outline" onClick={surprise} disabled={!data} className="h-14 rounded-[10px] border-[#1a1813] bg-transparent px-5 text-base font-semibold shadow-none hover:bg-white sm:h-16">
                  <m.span animate={{ rotate: rolls * 360 }} transition={{ type: "spring", stiffness: 160, damping: 14 }} className="inline-flex"><Dices className="size-6" /></m.span>
                  Surprise me
                </Button>
              </div>
              {failed && <p role="alert" className="mt-3 font-semibold">The episode library did not load. Please refresh the page to try again.</p>}
            </form>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <h2 className="text-xl font-bold tracking-tight">Or pick a slip</h2>
              <Button type="button" variant="ghost" onClick={() => setSlips((old) => { const rest = shuffled(QUESTIONS.filter((x) => !old.includes(x))); return [...rest, ...shuffled(old)].slice(0, SLIPS); })}
                className="h-11 rounded-[10px] px-3 text-base font-semibold hover:bg-white/60">
                <Shuffle className="size-5" />New slips
              </Button>
            </div>
            <ul className="mt-4 flex flex-wrap gap-3 sm:gap-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {slips.map((s, i) => (
                  <m.li key={s} tabIndex={-1} layout initial={{ opacity: 0, y: -60, rotate: TILT[i] * 5 }} animate={{ opacity: 1, y: 0, rotate: TILT[i] }} exit={{ opacity: 0, y: 40, rotate: TILT[i] * -4 }}
                    whileHover={{ rotate: 0, y: -5 }} whileTap={{ scale: 0.96 }} transition={{ type: "spring", stiffness: 380, damping: 24, delay: i * 0.025 }}>
                    <button type="button" onClick={() => { setQ(s); ask(s); }}
                      className="min-h-12 rounded-[3px] border border-[#e3cf8d] bg-white px-4 py-3 text-left text-[17px] font-medium outline-offset-3 hover:border-primary hover:text-primary focus-visible:outline-3 focus-visible:outline-primary sm:px-5">
                      {s}
                    </button>
                  </m.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="mt-8 text-[15px] text-[#5c5a54]">
              {data ? `${data.moments.length} moments from ${new Set(data.moments.map((x) => x.v)).size} episodes and ${new Set(data.moments.map((x) => x.g)).size} guests. ` : ""}
              Your question stays on your device.
            </p>
          </div>
        </section>

        {result && head && (
          <section ref={area} aria-labelledby="ask-answer" className="scroll-mt-[72px]">
            <div className="shell py-12 sm:py-16">
              <h2 id="ask-answer" ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-[-0.03em] outline-none sm:text-[44px] sm:leading-[1.08]">{head[0]}</h2>
              <p className="mt-2 mb-7 max-w-[70ch] text-muted-foreground">{head[1]}</p>
              {result.moments.length > 0
                ? <Stage key={result.id} result={result} roles={data?.roles ?? {}} episodes={episodes} onSurprise={surprise} />
                : (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => { setQ(""); field.current?.focus(); }} className="h-12 rounded-[10px] px-5 text-base font-semibold">Try other words</Button>
                    <Button variant="outline" onClick={surprise} className="h-12 rounded-[10px] border-input px-5 text-base font-semibold shadow-none"><Dices className="size-5" />Surprise me instead</Button>
                  </div>
                )}
            </div>
          </section>
        )}
      </MotionConfig>
    </LazyMotion>
  );
}
