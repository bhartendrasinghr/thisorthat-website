import { useEffect, useState } from "react";

/** Loads one of the site's own data files in the browser, so figures refreshed at build time show without a page change. */
export function useData<T>(file: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch(`/${file}`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(setData).catch(() => setFailed(true));
  }, [file]);
  return { data, failed };
}
