import projectsData from "../../../../data/projects.json";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return projectsData.projects.map((proj) => ({
    slug: proj.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata | undefined> {
  const { slug } = await params;
  const project = projectsData.projects.find((p) => p.slug === slug);

  if (!project) {
    return undefined;
  }

  return {
    title: `${project.title} | Case Study`,
    description: project.tagline,
  };
}

/** one row of the fact sheet at the top of the page */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-base text-foreground">{children}</dd>
    </div>
  );
}

const textLink =
  "font-medium text-foreground underline underline-offset-4 transition-colors duration-150 ease-out hover:text-muted-foreground";

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projectsData.projects.findIndex((p) => p.slug === slug);
  const project = projectsData.projects[index];

  if (!project) {
    notFound();
  }

  const next = projectsData.projects[(index + 1) % projectsData.projects.length];
  const { links } = project;

  return (
    <article className="mx-auto max-w-3xl py-6">
      <Link
        href="/#portfolio"
        className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <span
          aria-hidden
          className="transition-transform duration-150 ease-out group-hover:-translate-x-0.5"
        >
          ←
        </span>
        Back to projects
      </Link>

      <header className="mt-10">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {project.subtitle}
        </p>
      </header>

      {project.video?.embedUrl ? (
        <div className="relative mt-10 aspect-[20/9] w-full overflow-hidden rounded-2xl bg-muted">
          <iframe
            src={`${project.video.embedUrl}?autopause=0&title=0&byline=0&portrait=0`}
            title={project.video.title || project.title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        project.image && (
          <Image
            src={project.image}
            alt={project.title}
            width={1200}
            height={800}
            className="mt-10 aspect-[3/2] w-full rounded-2xl bg-muted object-cover"
            priority
          />
        )
      )}

      <dl className="mt-10 divide-y divide-border border-y border-border">
        <Fact label="Role">{project.role}</Fact>
        {project.client && <Fact label="Client">{project.client}</Fact>}
        {project.duration && <Fact label="Duration">{project.duration}</Fact>}
        <Fact label="Year">{project.year}</Fact>
        <Fact label="Tools">{project.techStack.join(", ")}</Fact>
        {(links.live || links.github || links.demo) && (
          <Fact label="Links">
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {links.live && (
                <a href={links.live} target="_blank" rel="noopener noreferrer" className={textLink}>
                  Live site ↗
                </a>
              )}
              {links.github && (
                <a href={links.github} target="_blank" rel="noopener noreferrer" className={textLink}>
                  Source code ↗
                </a>
              )}
              {links.demo && (
                <a href={links.demo} target="_blank" rel="noopener noreferrer" className={textLink}>
                  Watch on Vimeo ↗
                </a>
              )}
            </span>
          </Fact>
        )}
      </dl>

      <div className="mt-14 flex flex-col gap-12">
        <section>
          <h2 className="text-xl font-bold text-foreground">The problem</h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{project.problem}</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground">What I built</h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{project.solution}</p>
        </section>

        {project.features.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-foreground">What it does</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-base leading-7 text-muted-foreground">
              {project.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <span aria-hidden className="text-foreground/60">
                    •
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.outcomes.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-foreground">What changed for the client</h2>
            <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-muted/60 p-6 text-base leading-7 text-foreground sm:p-8 dark:bg-card">
              {project.outcomes.map((outcome) => (
                <p key={outcome}>{outcome}</p>
              ))}
            </div>
          </section>
        )}
      </div>

      {next && next.slug !== project.slug && (
        <footer className="mt-16 border-t border-border pt-8">
          <p className="text-sm text-muted-foreground">Next project</p>
          <Link
            href={`/projects/${next.slug}`}
            className="group mt-1 inline-flex items-baseline gap-2 text-xl font-bold text-foreground"
          >
            <span className="underline-offset-4 group-hover:underline">{next.title}</span>
            <span
              aria-hidden
              className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </footer>
      )}
    </article>
  );
}
