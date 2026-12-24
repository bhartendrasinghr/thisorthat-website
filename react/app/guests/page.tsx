import { calcMetadata } from "@/components/calc/page";
import { GuestDirectory, type Listed } from "@/components/library/guest-directory";
import { AreaPage } from "@/components/research";
import { cards, profiles } from "@/lib/library";

export const metadata = calcMetadata("guests.html", "Guests, This or That with Bhartendra", "The fund managers, founders, planners, teachers and journalists who have come on This or That with Bhartendra, and what each of them said.");

export default function Page() {
  const all = cards();
  const guests: Listed[] = profiles().map(({ bio: _bio, excerpt: _excerpt, ...g }) => ({ ...g, saidIn: all.find((e) => e.id === g.quoteVideo && e.guest === g.name)?.n ?? null }));
  return (
    <AreaPage area="conversations" file="guests.html" title="The people on the show" intro="Fund managers, founders, planners, teachers and journalists. Open anyone to see what they said and every conversation they were part of."
      disclaimer="Guests share their own views, and they are not advice from This or That. Being a guest is not an endorsement of a person or their firm. Everything here is for education only. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <GuestDirectory guests={guests} />
      <section className="shell pb-20">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-xl bg-muted p-8 sm:p-12">
          <div><h2 className="text-3xl font-bold tracking-tight">Know someone who should be here?</h2><p className="mt-2 max-w-[52ch] text-lg text-muted-foreground">It could be you. Money, career, leadership or communication: tell us who and what. Every request gets a reply.</p></div>
          <a href="be-a-guest.html" className="flex min-h-12 items-center rounded-[10px] bg-primary px-6 font-semibold text-white hover:bg-[#023a8d]">Suggest a guest</a>
        </div>
      </section>
    </AreaPage>
  );
}
