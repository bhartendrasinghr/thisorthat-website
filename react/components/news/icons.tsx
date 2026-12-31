import { Ban, Bell, Building2, CalendarDays, ChartLine, Check, Clock, Coins, FileText, Gavel, Gift, Hourglass, Landmark, Lock, type LucideIcon, Megaphone, Percent, Quote, Route, Scale, Send, ShieldCheck, Smartphone, Star, Tag, User, Users, Wallet } from "lucide-react";
import type { IconName } from "@/lib/news-text";

const PICTURES: Record<IconName, LucideIcon> = { ban: Ban, bell: Bell, building: Building2, calendar: CalendarDays, chart: ChartLine, check: Check, clock: Clock, coins: Coins, file: FileText, gavel: Gavel, gift: Gift, hourglass: Hourglass, landmark: Landmark, lock: Lock, megaphone: Megaphone, percent: Percent, person: User, phone: Smartphone, quote: Quote, route: Route, scale: Scale, send: Send, shield: ShieldCheck, star: Star, tag: Tag, users: Users, wallet: Wallet };

export function NewsIcon({ name, className, thin }: { name: IconName; className?: string; thin?: boolean }) {
  const I = PICTURES[name];
  return <I aria-hidden className={className} strokeWidth={thin ? 1.25 : 1.75} />;
}
