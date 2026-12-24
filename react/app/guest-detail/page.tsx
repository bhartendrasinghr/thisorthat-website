import { calcMetadata } from "@/components/calc/page";
import { GuestProfile } from "@/components/library/guest-profile";
import { TintPage } from "@/components/research";
import { articleCards, cards, profiles } from "@/lib/library";

// Every guest shares this file, so its title and real address are only known in the browser, which writes both.
export const metadata = { ...calcMetadata("guest-detail.html", "Guest, This or That with Bhartendra", "Guest profiles from This or That with Bhartendra: who they are, what they said, and every conversation they were part of."), title: null, alternates: {} };

export default function Page() {
  return (
    <TintPage area="conversations" file="guest-detail.html" disclaimer="Guests share their own views, and they are not advice from This or That. Being a guest is not an endorsement of a person or their firm. Everything here is for education only. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <GuestProfile guests={profiles()} episodes={cards()} articles={articleCards()} />
    </TintPage>
  );
}
