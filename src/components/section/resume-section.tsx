"use client";

import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

const BLUR_FADE_DELAY = 0.04;

const eyebrow =
  "text-[11px] font-medium uppercase tracking-[0.25em] text-muted-foreground";

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-bold mb-8">{children}</h2>;
}

/**
 * Which item of a timeline is "current" while scrolling: the one under a reading line that
 * moves down the screen as you scroll, or the nearest one when none is under it.
 */
function useActiveItem(count: number) {
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The line drifts from near the top of the screen (page top) to near the bottom (page
      // end), so the first stage is current at the start and the last one at the end, even
      // when the page is too short to scroll an item up to the middle.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const line = window.innerHeight * (0.25 + 0.5 * progress);
      let best = 0;
      let bestDistance = Infinity;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const { top, bottom } = el.getBoundingClientRect();
        const distance = line < top ? top - line : line > bottom ? line - bottom : 0;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      // at the very end of the page the last stage is always the current one
      if (max > 0 && window.scrollY >= max - 2) best = refs.current.length - 1;
      setActive(best);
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
  }, [count]);

  return { refs, active };
}

/** The timeline dot. The current stage glows and blinks; the others stay calm. */
function TimelineDot({ active }: { active: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute left-0 top-1 size-[15px] rounded-full bg-primary transition-all duration-500",
          active
            ? "scale-110 opacity-100 ring-4 ring-primary/20"
            : "scale-90 opacity-50 ring-0"
        )}
      />
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1 size-[15px] animate-ping rounded-full bg-primary/50 [animation-duration:1.4s] motion-reduce:animate-none"
        />
      )}
    </>
  );
}

const RAIL =
  "before:absolute before:bottom-0 before:left-[7px] before:top-3 before:w-px before:bg-border before:content-['']";

function Points({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul
      className={cn(
        "flex flex-col gap-3 text-[15px] leading-relaxed text-muted-foreground",
        className
      )}
    >
      {items.map((point) => (
        <li key={point} className="flex gap-2">
          <span aria-hidden className="text-foreground/60">•</span>
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ResumeSection() {
  const { experience, education, certifications } = DATA.resume;
  const jobs = useActiveItem(experience.length);
  const certs = useActiveItem(certifications.length);

  return (
    <div className="grid grid-cols-1 gap-14 xl:grid-cols-2 xl:gap-12">
      {/* Experience timeline */}
      <section aria-labelledby="resume-experience">
        <ColumnHeading>
          <span id="resume-experience">Experience</span>
        </ColumnHeading>
        <ol className={cn("relative flex flex-col gap-12", RAIL)}>
          {experience.map((job, index) => (
            <BlurFade key={job.id} delay={BLUR_FADE_DELAY * 2 + index * 0.06}>
              <li
                ref={(el) => {
                  jobs.refs.current[index] = el;
                }}
                className="relative pl-10"
              >
                <TimelineDot active={jobs.active === index} />

                {job.period && <p className={eyebrow}>{job.period}</p>}
                <h3
                  className={cn(
                    "text-xl font-bold tracking-tight text-foreground",
                    job.period && "mt-2"
                  )}
                >
                  {job.role}
                </h3>
                {job.companyUrl ? (
                  <a
                    href={job.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-lg font-semibold text-foreground underline-offset-4 hover:underline"
                  >
                    {job.company}
                  </a>
                ) : (
                  <p className="mt-3 text-lg font-semibold text-foreground">{job.company}</p>
                )}
                <p className="mt-3 border-l-2 border-border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
                  {[job.location, job.employmentType].filter(Boolean).join(" · ")}
                </p>
                <Points items={job.points} className="mt-5" />
              </li>
            </BlurFade>
          ))}
        </ol>

        <h2 className="mb-8 mt-14 text-xl font-bold">
          <span id="resume-education">Education</span>
        </h2>
        <div className="flex flex-col gap-6">
          {education.map((edu, index) => (
            <BlurFade key={edu.id} delay={BLUR_FADE_DELAY * 3 + index * 0.06}>
              <article className="rounded-3xl bg-muted/60 p-7 sm:p-8 dark:bg-card">
                <p className={eyebrow}>{edu.period}</p>
                <h3 className="mt-3 text-xl font-bold tracking-tight text-foreground">
                  {edu.degree}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {edu.institution}
                  {edu.location ? `, ${edu.location.split(",")[0]}` : ""}
                </p>
                <Points
                  items={[...(edu.grade ? [`Grade: ${edu.grade}`] : []), ...edu.points]}
                  className="mt-5"
                />
              </article>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <div className="flex flex-col gap-14">
          {/* Certifications */}
        {certifications.length > 0 && (
          <section aria-labelledby="resume-certifications">
            <ColumnHeading>
              <span id="resume-certifications">Certifications</span>
            </ColumnHeading>
            <ol className={cn("relative flex flex-col gap-12", RAIL)}>
              {certifications.map((cert, index) => (
                <BlurFade key={cert.id} delay={BLUR_FADE_DELAY * 4 + index * 0.06}>
                  <li
                    ref={(el) => {
                      certs.refs.current[index] = el;
                    }}
                    className="relative pl-10"
                  >
                    <TimelineDot active={certs.active === index} />

                    <p className={eyebrow}>
                      {[cert.year, cert.issuer].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground">
                      {cert.url ? (
                        <a
                          href={cert.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-4 hover:underline"
                        >
                          {cert.name}
                        </a>
                      ) : (
                        cert.name
                      )}
                    </h3>
                    <Points items={cert.points} className="mt-4" />
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block text-sm font-medium text-foreground underline underline-offset-4"
                      >
                        View certificate ↗
                      </a>
                    )}
                  </li>
                </BlurFade>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
