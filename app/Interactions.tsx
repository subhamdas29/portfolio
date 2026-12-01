"use client";

import { useEffect } from "react";
import { keys } from "@/lib/content";

/* Runs all the page's hand-written interactions (miku, the ID card, the 3D
   cards, the keyboard, the terminal…) once, after React has hydrated. */
export default function Interactions() {
  useEffect(() => {
    import("@/lib/site").then((m) => m.init({ keys }));
  }, []);
  return null;
}
