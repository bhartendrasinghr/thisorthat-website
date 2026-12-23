import { Skeleton } from "@/components/ui/skeleton";

/** What a research page shows while its figures load, or when they do not. */
export function DataState({ failed, height = 560 }: { failed: boolean; height?: number }) {
  if (failed) return <p role="alert" className="shell pb-16 text-lg">The numbers did not load. Refresh the page to try again.</p>;
  return <div className="shell pb-16" aria-busy="true"><Skeleton className="w-full rounded-xl" style={{ height }} /><span className="sr-only">Loading the numbers</span></div>;
}
