"use client";

import { ModeToggle } from "@/components/mode-toggle";
import { Upwork } from "@/components/tech-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useHashTab } from "@/lib/home-tabs";

/*
 * Collapsing is driven by the `data-sidebar="collapsed"` attribute on <html> (set before
 * first paint by a script in the layout). Every `lg:in-data-[sidebar=collapsed]:` class below
 * reacts to it, so the page never flashes the wrong state. Class names are written out in
 * full so Tailwind can see them. The drawer on small screens never collapses: those
 * classes only apply from the `lg` breakpoint up.
 */
const EASE = "ease-[cubic-bezier(0.4,0,0.2,1)]";

/** a label that slides and fades away when the sidebar collapses */
const label = cn(
  "ml-3 max-w-[12rem] overflow-hidden whitespace-nowrap opacity-100 transition-[max-width,opacity,margin] duration-300",
  EASE,
  "motion-reduce:transition-none lg:in-data-[sidebar=collapsed]:ml-0 lg:in-data-[sidebar=collapsed]:max-w-0 lg:in-data-[sidebar=collapsed]:opacity-0"
);

function Tip({
  text,
  show,
  side = "right",
  children,
}: {
  text: string;
  show: boolean;
  side?: "right" | "top";
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      {/* always mounted (keeps the tooltip uncontrolled); hidden when it isn't needed */}
      <TooltipContent
        side={side}
        sideOffset={10}
        className={cn(
          "overflow-visible rounded-xl px-3 py-1.5 text-sm shadow-lg",
          !show && "hidden"
        )}
      >
        {text}
        <TooltipArrow className="fill-primary" />
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarContent({
  active,
  onNavigate,
  layoutGroup,
  collapsed = false,
  onToggle,
}: {
  active: string | null;
  onNavigate?: () => void;
  layoutGroup: string;
  /** desktop only: whether the sidebar is currently collapsed (for tooltips) */
  collapsed?: boolean;
  /** desktop only: shows the collapse button when given */
  onToggle?: () => void;
}) {
  const upworkUrl = DATA.contact.social.Upwork?.url;
  const socials = Object.entries(DATA.contact.social);
  const desktop = !!onToggle;

  return (
    <div className="flex h-full flex-col">
      {/* Header: profile + collapse button */}
      <div className="relative shrink-0">
        {onToggle && (
          <Tip text={collapsed ? "Expand sidebar" : "Collapse sidebar"} show side="right">
            <button
              type="button"
              onClick={onToggle}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={cn(
                "absolute right-3 top-3 z-10 hidden size-9 items-center justify-center rounded-lg text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex",
                EASE,
                "motion-reduce:transition-none lg:in-data-[sidebar=collapsed]:right-[1.125rem] lg:in-data-[sidebar=collapsed]:top-4"
              )}
            >
              <PanelLeftClose className="size-[1.1rem] lg:in-data-[sidebar=collapsed]:hidden" />
              <PanelLeftOpen className="hidden size-[1.1rem] lg:in-data-[sidebar=collapsed]:block" />
            </button>
          </Tip>
        )}

        {/* name and title: slide away when collapsed */}
        <div
          className={cn(
            "max-h-[8rem] overflow-hidden px-6 pb-6 pt-10 opacity-100 transition-[max-height,opacity,padding] duration-300",
            EASE,
            "motion-reduce:transition-none lg:in-data-[sidebar=collapsed]:max-h-0 lg:in-data-[sidebar=collapsed]:pb-0 lg:in-data-[sidebar=collapsed]:pt-0 lg:in-data-[sidebar=collapsed]:opacity-0"
          )}
        >
          <div className="flex flex-col gap-1">
            <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-foreground">
              {DATA.name}
            </span>
            <span className="text-sm leading-snug text-muted-foreground">{DATA.title}</span>
          </div>
        </div>

        {/* keeps room for the collapse button once the profile has slid away */}
        <div
          aria-hidden
          className={cn(
            "hidden h-0 transition-[height] duration-300 lg:block",
            EASE,
            "motion-reduce:transition-none lg:in-data-[sidebar=collapsed]:h-[4.25rem]"
          )}
        />
      </div>

      {/* Navigation */}
      <nav aria-label="Main" className="flex-1 overflow-y-auto overflow-x-hidden px-3">
        <p
          className={cn(
            "max-h-6 overflow-hidden whitespace-nowrap px-4 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 opacity-100 transition-[max-height,opacity,padding] duration-300",
            EASE,
            "motion-reduce:transition-none lg:in-data-[sidebar=collapsed]:max-h-0 lg:in-data-[sidebar=collapsed]:pb-0 lg:in-data-[sidebar=collapsed]:opacity-0"
          )}
        >
          Menu
        </p>
        <ul className="flex flex-col gap-1">
          {DATA.navbar.map((item) => {
            const id = item.href.split("#")[1];
            const isActive = active === id;
            return (
              <li key={item.href}>
                <Tip text={item.label} show={desktop && collapsed}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    aria-label={item.label}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative flex items-center rounded-xl px-4 py-2.5 text-sm transition-colors",
                      isActive
                        ? "text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${layoutGroup}-active`}
                        className="absolute inset-0 rounded-xl bg-muted ring-1 ring-border"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <item.icon className="relative size-4 shrink-0" />
                    <span className={cn("relative", label)}>{item.label}</span>
                  </a>
                </Tip>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="flex shrink-0 flex-col gap-3 overflow-hidden border-t border-border px-3 py-4">
        {upworkUrl && (
          <Tip text="Hire me on Upwork" show={desktop && collapsed}>
            <a
              href={upworkUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Hire me on Upwork"
              className="group flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              <Upwork className="size-4 shrink-0" />
              <span className={label}>Hire me on Upwork</span>
              <ArrowUpRight
                className={cn(
                  "ml-auto size-4 shrink-0 opacity-100 transition-[transform,opacity,max-width] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:in-data-[sidebar=collapsed]:hidden"
                )}
              />
            </a>
          </Tip>
        )}
        <div
          className={cn(
            "flex items-center justify-between gap-1",
            "lg:in-data-[sidebar=collapsed]:flex-col lg:in-data-[sidebar=collapsed]:justify-center"
          )}
        >
          <div
            className={cn(
              "flex items-center gap-1",
              "lg:in-data-[sidebar=collapsed]:flex-col"
            )}
          >
            {socials.map(([name, social]) => {
              const Icon = social.icon;
              const isExternal = social.url.startsWith("http");
              return (
                <Tip key={name} text={name} show side={desktop && collapsed ? "right" : "top"}>
                  <a
                    href={social.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    aria-label={name}
                    className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                </Tip>
              );
            })}
          </div>
          <Tip text="Toggle theme" show side={desktop && collapsed ? "right" : "top"}>
            <div className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <ModeToggle className="size-4" />
            </div>
          </Tip>
        </div>
      </div>
    </div>
  );
}

/** the collapsed state lives on <html data-sidebar>; this lets React follow it without an effect */
function subscribeToSidebar(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-sidebar"],
  });
  return () => observer.disconnect();
}
const isSidebarCollapsed = () => document.documentElement.dataset.sidebar === "collapsed";

export default function Sidebar() {
  const pathname = usePathname();
  const hashTab = useHashTab();
  const active =
    pathname === "/" ? hashTab : pathname.startsWith("/projects") ? "portfolio" : null;
  const [open, setOpen] = useState(false);
  // follows the state the layout script restored before first paint (server render: expanded)
  const collapsed = useSyncExternalStore(subscribeToSidebar, isSidebarCollapsed, () => false);

  const toggleCollapsed = () => {
    const next = !collapsed;
    if (next) document.documentElement.dataset.sidebar = "collapsed";
    else delete document.documentElement.dataset.sidebar;
    try {
      localStorage.setItem("sidebar", next ? "collapsed" : "expanded");
    } catch {}
  };

  // close the phone menu when the page changes (adjusting state while rendering, as React advises)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden w-[var(--sb-w)] overflow-hidden border-r border-border bg-sidebar/80 backdrop-blur-xl transition-[width] duration-300 motion-reduce:transition-none lg:block",
          EASE
        )}
      >
        <SidebarContent
          active={active}
          layoutGroup="desktop"
          collapsed={collapsed}
          onToggle={toggleCollapsed}
        />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/#home" className="flex items-center gap-2.5">
          <Avatar className="size-8 rounded-lg border">
            <AvatarImage alt={DATA.name} src={DATA.avatarUrl} className="object-cover" />
            <AvatarFallback className="rounded-lg text-xs font-semibold">
              {DATA.initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-semibold">{DATA.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground"
        >
          <Menu className="size-4" />
        </button>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="overlay"
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] border-r border-border bg-background shadow-2xl lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
              <SidebarContent
                active={active}
                layoutGroup="mobile"
                onNavigate={() => setOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
