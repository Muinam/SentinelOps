// useDocumentTitle.ts
// Is file ka kaam: browser tab ke title me approval ka intezar karne wale incidents ki ginti dikhana: "(2) SentinelOps".

import { useEffect } from "react";

export function useDocumentTitle(pendingCount: number) {
  useEffect(() => {
    document.title = pendingCount > 0 ? `(${pendingCount}) SentinelOps` : "SentinelOps"; // Ginti ho to title me
  }, [pendingCount]);
}
