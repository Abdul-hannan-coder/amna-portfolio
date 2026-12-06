import BlurFade from "@/components/magicui/blur-fade";
import { NotchedProjectCard } from "@/components/ui/notched-project-card";
import { DATA } from "@/data/resume";

const BLUR_FADE_DELAY = 0.04;

export default function ProjectsSection() {
    return (
        <div className="flex min-h-0 flex-col gap-y-6">
            <div className="flex flex-col gap-y-3 items-start justify-start text-left">
                <h2 className="text-xl font-bold">Projects</h2>
                <p className="text-muted-foreground text-sm sm:text-base text-left">
                    Booking systems, automations, and CRM pipelines I&apos;ve built for real businesses. Each project includes a full walkthrough video.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2">
                {DATA.projects.map((project, id) => (
                    <BlurFade
                        key={project.slug}
                        delay={BLUR_FADE_DELAY * 2 + id * 0.06}
                        className="h-full"
                    >
                        <NotchedProjectCard
                            href={project.href}
                            title={project.title}
                            description={project.description}
                            image={project.image}
                            imageAlt={`${project.title} project thumbnail`}
                            badge={project.dates}
                            tags={project.technologies}
                            aspect="aspect-[3/2]"
                        />
                    </BlurFade>
                ))}
            </div>
        </div>
    );
}
