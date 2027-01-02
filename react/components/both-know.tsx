"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ANSWERS, compare, left, nameOf, QUESTIONS, resultText, type Answers, type Question } from "@/lib/both-know";
import { track } from "@/lib/format";

type Step = "start" | "one" | "pass" | "two" | "result";
const big = "h-auto min-h-12 px-6 text-base font-semibold whitespace-normal";
const h2 = "text-3xl leading-tight font-bold tracking-tight outline-none sm:text-[42px]";

/** Two people answer on their own, then see where only one of them knows. Nothing is kept or sent. */
export function BothKnow() {
  const [step, setStep] = useState<Step>("start");
  const [typed, setTyped] = useState(["", ""]);
  const [a, setA] = useState<Answers>({});
  const [b, setB] = useState<Answers>({});
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const names: [string, string] = [nameOf(typed[0], "The first person"), nameOf(typed[1], "the second person")];
  const Second = names[1] === "the second person" ? "The second person" : names[1];
  const first = names[0] === "The first person" ? "the first person" : names[0];
  const go = (s: Step) => { moved.current = true; setStep(s); };
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: "start" }); } }, [step]);

  return (
    <section className="shell pb-16" aria-label="Money check for two">
      {step === "start" && (
        <div className="max-w-2xl">
          <h2 ref={head} tabIndex={-1} className={`${h2} scroll-mt-28`}>How it works</h2>
          <ol className="mt-5 list-decimal space-y-2 pl-6 text-lg marker:font-semibold marker:text-muted-foreground">
            <li className="pl-1">One of you answers ten questions.</li>
            <li className="pl-1">Hand over the phone. The other person answers the same ten, without seeing the first answers.</li>
            <li className="pl-1">See what only one of you knows, and what to show each other.</li>
          </ol>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {["First person’s name", "Second person’s name"].map((label, i) => (
              <label key={label} className="block text-lg font-semibold">{label} <span className="font-normal text-muted-foreground">(optional)</span>
                <input value={typed[i]} maxLength={24} autoComplete="off" onChange={(e) => setTyped(typed.map((t, j) => (j === i ? e.target.value : t)))} className="mt-2 block min-h-12 w-full rounded-lg border border-input bg-background px-4 text-lg font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
              </label>
            ))}
          </div>
          <Button onClick={() => { go("one"); track("both_know_started", {}); }} className={`${big} mt-8`}>Start</Button>
          <p className="mt-5 text-muted-foreground">Names and answers aren’t saved or sent to us. They go when you close or refresh the page.</p>
        </div>
      )}
      {step === "one" && <Ask key="one" who={names[0]} head={head} value={a} set={setA} done={() => go("pass")} button="Done. Hide my answers" />}
      {step === "pass" && (
        <div className="max-w-2xl rounded-lg bg-tint px-6 py-10 sm:px-10">
          <h2 ref={head} tabIndex={-1} className={`${h2} scroll-mt-28`}>Now hand over the phone</h2>
          <p className="mt-4 text-lg">{Second} goes next. The first answers are hidden until you have both finished.</p>
          <Button onClick={() => go("two")} className={`${big} mt-7`}>I’m ready</Button>
        </div>
      )}
      {step === "two" && <Ask key="two" who={Second} head={head} value={b} set={setB} done={() => { go("result"); track("both_know_finished", {}); }} button="See where you both stand" />}
      {step === "result" && <Result a={a} b={b} names={[names[0], names[1]]} first={first} second={Second} head={head} again={() => { setA({}); setB({}); go("start"); }} />}
    </section>
  );
}

type Head = React.RefObject<HTMLHeadingElement | null>;
function Ask({ who, head, value, set, done, button }: { who: string; head: Head; value: Answers; set: (a: Answers) => void; done: () => void; button: string }) {
  const [tried, setTried] = useState(false);
  const missing = left(value);
  const finish = () => {
    if (!missing.length) return done();
    setTried(true);
    document.querySelector<HTMLInputElement>(`input[name="q-${missing[0].id}"]`)?.focus();
  };
  return (
    <div className="max-w-3xl">
      <h2 ref={head} tabIndex={-1} className={`${h2} scroll-mt-28 break-words`}>{who}, answer on your own</h2>
      <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">Say yes only if you could do it today without asking anyone. “Not sure” is a useful answer too.</p>
      <ol className="mt-6 divide-y divide-border border-y border-border">
        {QUESTIONS.map((q, i) => {
          const gap = tried && !value[q.id];
          return (
            <li key={q.id} className="py-6">
              <fieldset aria-describedby={gap ? `gap-${q.id}` : undefined}>
                <legend className="text-xl leading-snug font-bold"><span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>{q.ask}</legend>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-md">
                  {ANSWERS.map(([id, label]) => (
                    <label key={id} className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-input bg-background px-2 text-center font-semibold hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                      <input type="radio" name={`q-${q.id}`} checked={value[q.id] === id} onChange={() => set({ ...value, [q.id]: id })} className="sr-only" />{label}
                    </label>
                  ))}
                </div>
                {gap && <p id={`gap-${q.id}`} className="mt-3 font-semibold text-destructive">Pick one answer to go on.</p>}
              </fieldset>
            </li>
          );
        })}
      </ol>
      <Button onClick={finish} className={`${big} mt-8`}>{button}</Button>
      <p role="status" className="mt-3 text-muted-foreground">{missing.length ? `${QUESTIONS.length - missing.length} of ${QUESTIONS.length} answered` : "All ten answered"}</p>
    </div>
  );
}

function Result({ a, b, names, first, second, head, again }: { a: Answers; b: Answers; names: [string, string]; first: string; second: string; head: Head; again: () => void }) {
  const [said, setSaid] = useState("");
  const r = compare(a, b);
  const one = r.onlyA.length + r.onlyB.length;
  const copy = async () => {
    try { await navigator.clipboard.writeText(resultText(a, b, names)); setSaid("Copied. Paste it in a message or your notes."); track("both_know_copied", {}); }
    catch { setSaid("This browser didn’t let us copy. You can take a screenshot instead."); }
  };
  const start: [Question, string] | null = r.onlyA[0] ? [r.onlyA[0], r.onlyA[0].show] : r.onlyB[0] ? [r.onlyB[0], r.onlyB[0].show] : r.neither[0] ? [r.neither[0], r.neither[0].find] : null;
  return (
    <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
      <div className="self-start lg:sticky lg:top-28">
        <h2 ref={head} tabIndex={-1} className={`${h2} scroll-mt-28`}>{r.both.length === QUESTIONS.length ? "You both know all ten" : `You both know ${r.both.length} of ${QUESTIONS.length}`}</h2>
        <p className="mt-3 text-lg text-muted-foreground">{one > 0 && `Only one of you knows ${one}. `}{r.neither.length > 0 && `Neither of you is sure about ${r.neither.length}.`}{!start && "Write it all down once, so the rest of the family can find it too."}</p>
        {start && <div className="mt-6 rounded-lg bg-tint px-6 py-5"><h3 className="text-xl font-bold">Start with this one</h3><p className="mt-2 text-lg"><strong>{start[0].topic}.</strong> {start[1]}</p></div>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className={big}><a href="/family-money-list.html">Write it all in one list</a></Button>
          <Button variant="outline" onClick={copy} className={big}>{said.startsWith("Copied") ? <Check aria-hidden /> : <Copy aria-hidden />}Copy this result</Button>
          <Button variant="outline" onClick={again} className={big}>Start again</Button>
        </div>
        <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
      </div>
      <div className="space-y-10">
        <Group title={`${names[0]} can show ${names[1]}`} list={r.onlyA} say="show" />
        <Group title={`${second} can show ${first}`} list={r.onlyB} say="show" />
        <Group title="Find out together" list={r.neither} say="find" />
        {r.both.length > 0 && <div><h3 className="text-2xl font-bold">You both know</h3><ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-lg">{r.both.map((q) => <li key={q.id} className="flex items-center gap-2"><Check aria-hidden className="size-5 text-primary" />{q.topic}</li>)}</ul></div>}
      </div>
    </div>
  );
}

function Group({ title, list, say }: { title: string; list: Question[]; say: "show" | "find" }): ReactNode {
  if (!list.length) return null;
  return (
    <div>
      <h3 className="text-2xl font-bold break-words">{title}</h3>
      <dl className="mt-3 divide-y divide-border border-y border-border">{list.map((q) => <div key={q.id} className="py-4"><dt className="text-lg font-bold">{q.topic}</dt><dd className="mt-1 max-w-[60ch] text-lg">{q[say]}</dd></div>)}</dl>
    </div>
  );
}
