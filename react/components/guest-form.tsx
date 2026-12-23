"use client";

import { useEffect, useRef, useState } from "react";
import { Area, Choices, Field, isEmail, SendRow, text, Trap, useSend, webAddress } from "@/components/form";

const AREAS = ["Money and investing", "Career", "Leadership", "Communication", "Health and personal growth", "Something else"].map((a) => [a, a] as const);

/** Many requests come from an agency or the guest's own team, so the form asks who is filling it in. */
export function GuestForm() {
  const [mode, setMode] = useState("self");
  const behalf = mode === "behalf", whose = behalf ? "Guest's" : "Your";
  const thanks = useRef<HTMLDivElement>(null);
  const { state, problem, form } = useSend({
    url: "/api/guest-request",
    failed: "Could not send just now. Give it a minute and try again, what you wrote is still here.",
    read: (f) => {
      const link = (k: string) => webAddress(text(f, k)) ?? text(f, k), other = f.get("mode") === "behalf";
      return {
        mode: other ? "behalf" : "self", name: text(f, "name"), profile: link("profile"), area: text(f, "area"), topic: text(f, "topic"), email: text(f, "email"),
        role: text(f, "role"), phone: text(f, "phone"), link: link("link"), why: text(f, "why"),
        rep: other ? text(f, "rep") : "", guest_agreed: other ? text(f, "agreed") : "", website: String(f.get("website") ?? ""), page: "be-a-guest",
      };
    },
    check: (d) => {
      const other = d.mode === "behalf";
      if (!d.name) return { say: other ? "Add the guest's name." : "A name would help, even just your first.", field: "name" };
      if (!d.profile) return { say: other ? "Add the guest's LinkedIn or website." : "Add your LinkedIn or website.", field: "profile" };
      if (webAddress(d.profile) === null) return { say: "That link does not look quite right. Paste the full address.", field: "profile" };
      if (!d.area) return { say: "Pick the topic area that fits best. Something else is fine.", field: "area" };
      if (!d.topic) return { say: "Give the topic in one line. It does not need to be polished.", field: "topic" };
      if (!d.email) return { say: "Leave an email, or a reply has nowhere to go.", field: "email" };
      if (!isEmail(d.email)) return { say: "That email does not look quite right.", field: "email" };
      if (webAddress(d.link) === null) return { say: "The talk or interview link does not look quite right. Paste the full address.", field: "link" };
      return null;
    },
    on: (step, d) => {
      const w = window as unknown as { gtag?: (...a: unknown[]) => void; TOT_PAGE_TYPE?: string };
      if (step === "sent") w.gtag?.("event", "guest_request", { page_type: w.TOT_PAGE_TYPE, request_mode: d!.mode, topic_area: d!.area });
    },
  });
  useEffect(() => { if (state === "sent") { thanks.current?.focus(); thanks.current?.scrollIntoView({ block: "center" }); } }, [state]);

  if (state === "sent") return (
    <div ref={thanks} tabIndex={-1} className="outline-none">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Got it, thank you.</h2>
      <p className="mt-3 max-w-[60ch] text-lg">I go through requests once a week, so you will hear from me after the next round. Until then, the <a href="episodes.html" className="text-primary underline underline-offset-4">past episodes</a> show how conversations here usually go.</p>
    </div>
  );
  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Who should come on, and what about?</h2>
      <form {...form} className="mt-8 space-y-7">
        <Choices name="mode" label="Who is filling this in?" value={mode} onChange={setMode} options={[["self", "I'm the guest"], ["behalf", "I'm asking for someone else"]]} />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="name" label={behalf ? "Guest's name" : "Your name"} autoComplete={behalf ? "off" : "name"} maxLength={120} problem={problem} />
          <Field name="profile" label={`${whose} LinkedIn or website`} hint="So I can read about the work before I reply." type="url" maxLength={500} placeholder="https://" problem={problem} />
        </div>
        <Choices name="area" label="Topic area" options={AREAS} problem={problem} />
        <Field name="topic" label="The topic, in one line" maxLength={200} placeholder="How to decide when you do not have all the facts" problem={problem} />
        <Field name="email" label="Your email" hint={behalf ? "I will reply to you here, not to the guest." : "I will reply here."} type="email" autoComplete="email" maxLength={160} problem={problem} className="sm:max-w-[50%] sm:pr-3" />
        {behalf && (
          <div className="grid gap-6 sm:grid-cols-2">
            <Field name="rep" label="Your name and company" optional maxLength={200} placeholder="Priya, ABC Communications" />
            <Choices name="agreed" label="Has the guest agreed?" hint="optional" options={[["yes", "Yes"], ["not_yet", "Not yet"]]} />
          </div>
        )}
        <div className="space-y-6 border-t border-border pt-7">
          <p className="text-xl font-bold">These help, but you can skip them</p>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field name="role" label={`${whose} role and company`} maxLength={200} placeholder="Founder, XYZ" />
            <Field name="phone" label="Your phone" type="tel" autoComplete="tel" maxLength={30} />
          </div>
          <Field name="link" label="A past talk, podcast or interview" type="url" maxLength={500} placeholder="https://" problem={problem} />
          <Area name="why" label="Why would this show's audience care?" maxLength={3000} placeholder="What would people understand or do differently after the episode?" />
        </div>
        <Trap />
        <SendRow state={state} problem={problem} label="Send request" note="Goes to Bhartendra and nowhere else. These details are used only to reply about this request." />
      </form>
    </>
  );
}
