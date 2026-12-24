import { calcMetadata } from "@/components/calc/page";
import { GuestForm } from "@/components/guest-form";
import { AreaPage } from "@/components/research";

export const metadata = calcMetadata("be-a-guest.html", "Be a guest, This or That with Bhartendra", "Want to come on This or That with Bhartendra, or know someone who should? Money, career, leadership, communication: send a short request and get a reply.");

const STEPS = [
  ["Send the short form", "For yourself, or for someone you represent. Five short answers are enough to start."],
  ["I read every request myself", "I go through them once a week."],
  ["You hear back either way", "If it fits, we pick a date and talk it through before we record."],
];

export default function Page() {
  return (
    <AreaPage area="conversations" file="be-a-guest.html" title="Come on the show, or send someone who should"
      intro="Do you work in money, careers, leadership, communication or personal growth? Or do you know someone who does? I would like to hear from you."
      disclaimer="This or That with Bhartendra is a podcast and website. Everything on this site is education, not investment advice.">
      <section className="shell grid gap-10 py-12 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr] lg:gap-x-20 lg:py-16">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-4 border-t border-border">
              {STEPS.map(([t, d], i) => <li key={t} className="grid grid-cols-[2rem_1fr] border-b border-border py-4"><span aria-hidden className="num text-lg font-bold text-primary">{i + 1}</span><div><strong className="text-lg">{t}</strong><p className="text-muted-foreground">{d}</p></div></li>)}
            </ol>
          </div>
        <div id="request" className="scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 rounded-xl border border-border p-5 sm:p-10"><GuestForm /></div>
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Who fits</h2>
            <p className="mt-3">People who have done real work on their subject: running a business, leading teams, managing money, advising clients, doing research, or living through the thing itself. And who can share what they learned in a way others can use.</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">No product pitches</h2>
            <p className="mt-3">You can mention your fund or company as an example. Please don&apos;t come on to sell it.</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">About the show</h2>
            <p className="mt-3">It began in 2025 with money, and now covers work and life too. Each episode is a long conversation, published on YouTube. The people who watch would rather hear an honest view than a sales pitch.</p>
            <p className="mt-3"><a href="episodes.html" className="font-semibold text-primary underline underline-offset-4">See past episodes</a></p>
          </div>
        </div>
      </section>
    </AreaPage>
  );
}
