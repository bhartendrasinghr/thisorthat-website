"use client";

import { Area, Field, isEmail, SendRow, text, Trap, useSend } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function WriteToMe({ label }: { label: string }) {
  const { state, problem, form, reset } = useSend({
    url: "/api/message",
    failed: "That didn't send. Your message is still here, so wait a minute and try again.",
    read: (f) => ({ name: text(f, "name"), email: text(f, "email"), subject: text(f, "subject"), message: text(f, "message"), website: String(f.get("website") ?? ""), page: "about" }),
    check: (d) => !d.name ? { say: "Please add your name. Your first name is fine.", field: "name" }
      : !d.email ? { say: "Please add your email so I can reply.", field: "email" }
      : !isEmail(d.email) ? { say: "That email address doesn't look right. Please check it.", field: "email" }
      : !d.subject ? { say: "Please add a subject.", field: "subject" }
      : d.message.length < 2 ? { say: "Please write your message.", field: "message" } : null,
  });
  return (
    <Dialog onOpenChange={(open) => { if (open && state === "sent") reset(); }}>
      <DialogTrigger asChild><Button className="h-13 rounded-[10px] px-7 text-lg font-semibold">{label}</Button></DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-xl p-6 sm:max-w-xl sm:p-8">
        {state === "sent" ? (
          <div role="status">
            <DialogTitle className="text-3xl font-bold tracking-tight">Your message is sent.</DialogTitle>
            <DialogDescription className="mt-3 text-lg text-foreground">I read these myself, so please give me a few days to reply.</DialogDescription>
            <DialogClose asChild><Button className="mt-6 h-12 rounded-[10px] px-6 text-base font-semibold">Close</Button></DialogClose>
          </div>
        ) : (
          <>
            <div>
              <DialogTitle className="text-3xl font-bold tracking-tight">What's on your mind?</DialogTitle>
              <DialogDescription className="mt-1 text-base text-muted-foreground">This comes straight to me.</DialogDescription>
            </div>
            <form {...form} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="name" label="Your name" autoComplete="name" maxLength={120} problem={problem} />
                <Field name="email" label="Your email" type="email" autoComplete="email" maxLength={160} problem={problem} />
              </div>
              <Field name="subject" label="Subject" maxLength={200} placeholder="A question, or something I got wrong" problem={problem} />
              <Area name="message" label="Message" maxLength={5000} problem={problem} />
              <Trap />
              <SendRow state={state} problem={problem} label="Send message" note="I'll get this by email. You won't be added to any mailing list." />
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
