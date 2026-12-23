"use client";

import { Area, Field, isEmail, SendRow, text, Trap, useSend } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function WriteToMe({ label }: { label: string }) {
  const { state, problem, form, reset } = useSend({
    url: "/api/message",
    failed: "Could not send just now. Give it a minute and try again, what you wrote is still here.",
    read: (f) => ({ name: text(f, "name"), email: text(f, "email"), subject: text(f, "subject"), message: text(f, "message"), website: String(f.get("website") ?? ""), page: "about" }),
    check: (d) => !d.name ? { say: "A name would help, even just your first.", field: "name" }
      : !d.email ? { say: "Leave an email, or a reply has nowhere to go.", field: "email" }
      : !isEmail(d.email) ? { say: "That email does not look quite right.", field: "email" }
      : !d.subject ? { say: "A subject line, so this does not land as another untitled email.", field: "subject" }
      : d.message.length < 2 ? { say: "The message is empty.", field: "message" } : null,
  });
  return (
    <Dialog onOpenChange={(open) => { if (open && state === "sent") reset(); }}>
      <DialogTrigger asChild><Button className="h-13 rounded-[10px] px-7 text-lg font-semibold">{label}</Button></DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-xl p-6 sm:max-w-xl sm:p-8">
        {state === "sent" ? (
          <div role="status">
            <DialogTitle className="text-3xl font-bold tracking-tight">That is on its way.</DialogTitle>
            <DialogDescription className="mt-3 text-lg text-foreground">Bhartendra reads these himself, so a reply may take a few days rather than a few minutes.</DialogDescription>
            <DialogClose asChild><Button className="mt-6 h-12 rounded-[10px] px-6 text-base font-semibold">Close</Button></DialogClose>
          </div>
        ) : (
          <>
            <div>
              <DialogTitle className="text-3xl font-bold tracking-tight">What is on your mind?</DialogTitle>
              <DialogDescription className="mt-1 text-base text-muted-foreground">This goes to Bhartendra.</DialogDescription>
            </div>
            <form {...form} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="name" label="Your name" autoComplete="name" maxLength={120} problem={problem} />
                <Field name="email" label="Your email" type="email" autoComplete="email" maxLength={160} problem={problem} />
              </div>
              <Field name="subject" label="Subject" maxLength={200} placeholder="A question, or something I got wrong" problem={problem} />
              <Area name="message" label="Message" maxLength={5000} problem={problem} />
              <Trap />
              <SendRow state={state} problem={problem} label="Send message" note="Goes to Bhartendra's inbox and nowhere else. No list, no newsletter." />
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
