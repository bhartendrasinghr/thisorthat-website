import { calcMetadata } from "@/components/calc/page";
import { LegalPage } from "@/components/legal";

export const metadata = calcMetadata("privacy.html", "Privacy, ThisOrThat with Bhartendra", "What ThisOrThat collects, what it never collects, and exactly what happens to anything you share with us. Short, in plain English.");
export default function Page() { return <LegalPage file="privacy.html" />; }
