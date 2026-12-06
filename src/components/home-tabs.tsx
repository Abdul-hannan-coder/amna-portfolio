"use client";

import { Tabs } from "@/components/ui/vercel-tabs";
import { HOME_TABS, DEFAULT_TAB, useHashTab, type HomeTabId } from "@/lib/home-tabs";
import { useEffect, useRef } from "react";

export default function HomeTabs({ panels }: { panels: Record<HomeTabId, React.ReactNode> }) {
  const active = useHashTab();
  const barRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // switching tabs from further down the page (e.g. the sidebar) brings the tab bar back into view
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const bar = barRef.current;
    if (bar && bar.getBoundingClientRect().top < 0) {
      bar.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [active]);

  const change = (id: string) => {
    // the hash drives the active tab, so the sidebar, back button and shared links agree
    if (id === DEFAULT_TAB && !window.location.hash) return;
    window.location.hash = id;
  };

  return (
    <div className="flex flex-col gap-8">
      <div
        ref={barRef}
        id="tabs"
        className="-mx-1 overflow-x-auto pb-2 scrollbar-custom border-b border-border"
      >
        <Tabs tabs={HOME_TABS} activeTab={active} onTabChange={change} className="px-1" />
      </div>
      {HOME_TABS.map((tab) =>
        tab.id === active ? (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            className="flex flex-col gap-10"
          >
            {panels[tab.id]}
          </div>
        ) : null
      )}
    </div>
  );
}
