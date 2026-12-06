"use client";

import { useEffect, useState } from "react";

export const HOME_TABS = [
  { id: "about", label: "About" },
  { id: "resume", label: "Resume" },
  { id: "portfolio", label: "Portfolio" },
  { id: "contact", label: "Contact" },
] as const;

export type HomeTabId = (typeof HOME_TABS)[number]["id"];

export const DEFAULT_TAB: HomeTabId = "portfolio";

const isTab = (v: string): v is HomeTabId => HOME_TABS.some((t) => t.id === v);

function readHash(): HomeTabId {
  const hash = window.location.hash.replace("#", "");
  return isTab(hash) ? hash : DEFAULT_TAB;
}

/** The homepage tab named in the URL hash (Portfolio when there is none). */
export function useHashTab(): HomeTabId {
  const [tab, setTab] = useState<HomeTabId>(DEFAULT_TAB);

  useEffect(() => {
    const sync = () => setTab(readHash());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return tab;
}
