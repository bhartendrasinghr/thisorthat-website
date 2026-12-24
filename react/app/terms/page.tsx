import { calcMetadata } from "@/components/calc/page";
import { LegalPage } from "@/components/legal";

export const metadata = calcMetadata("terms.html", "Terms, This or That with Bhartendra", "The terms of using thisorthatshow.in, in plain English: education not advice, no promises of returns, verify every professional, and use your own judgment.");
export default function Page() { return <LegalPage file="terms.html" />; }
