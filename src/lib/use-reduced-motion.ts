"use client";

import { useEffect, useState } from "react";

/** prefers-reduced-motion, but false during the first render so server and
    client HTML match. Use it for behaviour, not for initial markup. */
export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}
