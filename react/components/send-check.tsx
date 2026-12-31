"use client";

import { Check, Copy, ExternalLink, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/format";
import { FAMILY, LOSSES, READ_ON, SENT, SITUATIONS } from "@/lib/send-check";

const out = { target: "_blank", rel: "noopener noreferrer" };
const PORTAL = "cybercrime.gov.in";
const heading = "text-3xl leading-tight font-bold tracking-tight sm:text-[42px]";

/** Pick what you are being asked to do, and see how to check it. Nothing is typed, kept or sent. */
export function SendCheck() {
  const [id, setId] = useState(SITUATIONS[0].id);
  const [said, setSaid] = useState("");
  const [shown, setShown] = useState("");
  const answer = useRef<HTMLHeadingElement>(null);
  const s = SITUATIONS.find((x) => x.id === id)!;
  const pick = (next: string) => {
    setId(next);
    setShown(`Showing: ${SITUATIONS.find((x) => x.id === next)!.ask}`);
    // On a phone the answer sits below the list, so take the reader there.
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => { answer.current?.focus({ preventScroll: true }); answer.current?.scrollIntoView({ block: "start" }); });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(FAMILY); setSaid("Copied. Paste it in your family group."); track("send_check_copied", {}); }
    catch { setSaid("This browser didn’t let us copy. Press and hold the message to select it."); }
  };

  return (
    <>
      <section className="shell pb-12" aria-labelledby="sc-sent">
        <div className="grid gap-6 rounded-xl bg-foreground p-6 text-background sm:p-8 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-12">
          <div>
            <h2 id="sc-sent" className="text-2xl font-bold sm:text-3xl">Already sent the money?</h2>
            <p className="mt-2 text-lg">Act now. Reporting early gives a better chance of stopping it.</p>
            <a href="tel:1930" className="mt-5 inline-flex min-h-14 items-center gap-3 rounded-lg bg-background px-6 text-2xl font-bold text-foreground hover:bg-muted"><Phone aria-hidden className="size-6" />Call 1930</a>
          </div>
          <ol className="list-decimal space-y-2 pl-6 text-lg">{SENT.map((x) => <li key={x} className="pl-1">{x.includes(PORTAL) ? <>Report it at <a href={`https://${PORTAL}`} {...out} className="font-semibold underline underline-offset-4">{PORTAL}</a>.</> : x}</li>)}</ol>
        </div>
      </section>

      <section className="shell pb-16" aria-labelledby="sc-ask">
        <h2 id="sc-ask" className={heading}>What are they asking you to do?</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-[5fr_7fr] lg:gap-12">
          <div>
          <p role="status" className="sr-only">{shown}</p>
          <ul className="space-y-2">
            {SITUATIONS.map((x) => (
              <li key={x.id}><Button variant="outline" aria-pressed={x.id === id} onClick={() => pick(x.id)} className="h-auto min-h-14 w-full justify-start px-5 py-3 text-left text-lg font-semibold whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{x.ask}</Button></li>
            ))}
          </ul>
          </div>
          <div className="self-start rounded-xl border border-border bg-background p-6 sm:p-10">
            <h3 ref={answer} tabIndex={-1} className="scroll-mt-28 text-2xl leading-tight font-bold outline-none sm:text-3xl">{s.ask}</h3>
            <figure className="mt-5">
              <blockquote className="max-w-[40ch] rounded-2xl rounded-tl-sm bg-muted px-5 py-4 text-lg">{s.message}</blockquote>
              <figcaption className="mt-2 text-muted-foreground">A made-up example of such a message</figcaption>
            </figure>
            <p className="mt-6 max-w-[56ch] text-lg">{s.know}</p>
            <h4 className="mt-6 text-lg font-bold">What to do</h4>
            <ol className="mt-2 list-decimal space-y-2 pl-6 text-lg marker:font-semibold marker:text-muted-foreground">{s.steps.map((x) => <li key={x} className="pl-1">{x}</li>)}</ol>
            {s.check && <Button asChild className="mt-6 h-auto min-h-12 px-5 text-base font-semibold whitespace-normal"><a href={s.check[1]} {...out}>{s.check[0]}<ExternalLink aria-hidden /><span className="sr-only"> (opens SEBI’s site in a new tab)</span></a></Button>}
            <div className="mt-8 border-t border-border pt-4 text-muted-foreground">
              <p>Where this comes from, read on {READ_ON}:</p>
              <ul>{s.sources.map(([label, url]) => <li key={url}><a href={url} {...out} className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">{label}</a></li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted" aria-labelledby="sc-family">
        <div className="shell grid gap-8 py-16 lg:grid-cols-[5fr_7fr] lg:gap-12">
          <div>
            <h2 id="sc-family" className={heading}>Send this to your family</h2>
            <p className="mt-3 max-w-[46ch] text-lg text-muted-foreground">India lost ₹22,495 crore to cyber fraud in 2025. Fake investment and trading schemes made up 76% of it. <a href={LOSSES[1]} {...out} className="font-semibold text-primary underline underline-offset-4">{LOSSES[0]}</a></p>
          </div>
          <div>
            <p className="rounded-2xl rounded-tl-sm border border-border bg-background p-6 text-lg break-words whitespace-pre-line">{FAMILY}</p>
            <Button onClick={copy} className="mt-4 h-auto min-h-12 px-5 text-base font-semibold">{said.startsWith("Copied") ? <Check aria-hidden /> : <Copy aria-hidden />}Copy the message</Button>
            <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
          </div>
        </div>
      </section>
    </>
  );
}
