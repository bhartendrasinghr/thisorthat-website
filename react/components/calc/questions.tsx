/** Questions to take away. Plain text on the page, so search engines and readers without scripts get it. */
export function Questions({ items, title = "Questions worth asking first" }: { items: [string, string][]; title?: string }) {
  return (
    <section className="shell pt-16">
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      <dl className="mt-6 grid gap-x-12 border-t border-border sm:grid-cols-2">
        {items.map(([q, a]) => <div key={q} className="border-b border-border py-6"><dt className="text-xl font-bold">{q}</dt><dd className="mt-2 max-w-[52ch] text-muted-foreground">{a}</dd></div>)}
      </dl>
    </section>
  );
}
