"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { FallbackImg } from "@/components/fallback-img";

/**
 * AnimatedServices
 *
 * Adapted from "Services 02 - Dark Services Animated Block" by ShadcnSpace
 * (free, shadcnspace.com). A list of services where the active row reveals its
 * description and swaps the preview image next to it.
 *
 * Changes from the original: no @iconify/react (uses lucide-react), the active
 * row also follows scrolling and responds to focus and tap (the original only
 * handled mouse hover),
 * previews crossfade, and the colours follow the theme in light and dark mode.
 */

export interface ServiceItem {
  heading: string;
  descp: string;
  image: string;
  /** shown if `image` is missing */
  fallbackImage?: string;
}

export interface AnimatedServicesProps {
  data: ServiceItem[];
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
  className?: string;
}

export function AnimatedServices({
  data,
  title = "Services",
  description,
  cta,
  className,
}: AnimatedServicesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Scrolling steps through the services at every screen size. The picture stays pinned
  // while the list scrolls (beside it on wide screens, above it on small ones).
  useEffect(() => {
    const list = listRef.current;
    if (!list || data.length < 2) return;
    const wide = window.matchMedia("(min-width: 768px)");
    let frame = 0;

    const update = () => {
      frame = 0;

      // Small screens: the pinned picture covers the top of the screen, so the picture must
      // match the first service you can actually see below it. When one scrolls away under
      // the picture, the next one takes over, so the picture never gets ahead of the list.
      if (!wide.matches) {
        const rows = Array.from(list.children) as HTMLElement[];
        if (rows.length === 0) return;
        const covered = previewRef.current?.getBoundingClientRect().bottom ?? 0;
        const line = covered + 28;
        let next = rows.length - 1;
        for (let i = 0; i < rows.length; i++) {
          if (line < rows[i].getBoundingClientRect().bottom) {
            next = i;
            break;
          }
        }
        setActiveIndex((current) => (current === next ? current : next));
        return;
      }

      // Wider screens: the picture sits beside the list, so the active row is the one at the
      // middle of the screen. Its position comes from how far the middle is through the list,
      // which stays about the same as rows open and close, so it can't feed back on itself.
      const { top, height } = list.getBoundingClientRect();
      if (height === 0) return;
      const progress = (window.innerHeight * 0.5 - top) / height;
      const next = Math.min(data.length - 1, Math.max(0, Math.floor(progress * data.length)));
      setActiveIndex((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [data.length]);

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">{title}</h2>
          {description && (
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">{description}</p>
          )}
        </div>
        {cta && (
          <a
            href={cta.href}
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-primary p-1 ps-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {cta.label}
            <span className="rounded-full bg-background p-2 text-foreground transition-transform duration-300 ease-in-out group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </a>
        )}
      </div>

      {/* a flex column on small screens (so the picture can stay pinned through the whole list),
          a two-column grid from md up */}
      <div className="flex flex-col gap-2 md:grid md:grid-cols-12 md:gap-10">
        {/* preview: every image stays mounted so switching crossfades. On small screens this
            wrapper is pinned just under the top bar; from md up the picture inside is pinned. */}
        <div
          ref={previewRef}
          className="sticky top-14 z-10 bg-background py-3 md:static md:z-auto md:col-span-5 md:bg-transparent md:py-0"
        >
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-3xl bg-muted md:sticky md:top-8">
            {data.map((item, index) => (
              <FallbackImg
                key={item.heading}
                src={item.image}
                fallback={item.fallbackImage}
                alt={index === activeIndex ? `${item.heading} preview` : ""}
                aria-hidden={index !== activeIndex}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out",
                  index === activeIndex ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
                )}
              />
            ))}
          </div>
        </div>

        <div ref={listRef} className="md:col-span-7">
          {data.map((item, index) => {
            const active = index === activeIndex;
            return (
              <div
                key={item.heading}
                role="button"
                tabIndex={0}
                aria-expanded={active}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex(index);
                  }
                }}
                className="group relative flex cursor-pointer flex-col gap-2 border-t border-border py-5 outline-none last:border-b focus-visible:bg-muted/50"
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className={cn(
                      "w-6 shrink-0 font-mono text-xs tabular-nums transition-colors",
                      active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3
                    className={cn(
                      "text-xl font-semibold leading-snug transition-colors duration-300 group-hover:text-foreground sm:text-2xl",
                      active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {item.heading}
                  </h3>
                </div>
                {/* grid-rows trick animates height without measuring */}
                <div
                  className={cn(
                    "grid pl-10 transition-all duration-300 ease-out",
                    active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <p className="overflow-hidden text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {item.descp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AnimatedServices;
