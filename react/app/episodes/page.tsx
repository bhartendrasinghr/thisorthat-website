import { calcMetadata } from "@/components/calc/page";
import { EpisodeLibrary } from "@/components/library/episode-library";
import { AreaPage } from "@/components/research";
import { cards } from "@/lib/library";

export const metadata = calcMetadata("episodes.html", "All conversations, This or That with Bhartendra", "Every conversation from This or That with Bhartendra. Search by guest or topic: fund managers, founders, planners and teachers on the money questions India asks.");

export default function Page() {
  return (
    <AreaPage area="conversations" file="episodes.html" title="Every conversation" intro={<>Search by guest or topic. If you have a question of your own, <a href="ask.html" className="font-semibold text-primary underline underline-offset-4">see what the guests said about it</a>.</>}
      disclaimer="Guests share their own views, and they are not advice from This or That. Everything here is for education only. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <EpisodeLibrary all={cards()} />
      <section className="border-t border-border bg-muted">
        <div className="shell flex flex-wrap items-center justify-between gap-6 py-12">
          <h2 className="max-w-[24ch] text-3xl font-bold tracking-tight">New conversations go up on YouTube first</h2>
          <a href="https://www.youtube.com/@ThisOrThatPodcastIndia?sub_confirmation=1" rel="noopener" className="flex min-h-12 items-center rounded-[10px] bg-primary px-6 font-semibold text-white hover:bg-[#023a8d]">Subscribe on YouTube</a>
        </div>
      </section>
    </AreaPage>
  );
}
