import BlurFade from "@/components/magicui/blur-fade";
import { TECH_ICONS } from "@/components/tech-icons";
import { DATA } from "@/data/resume";

const BLUR_FADE_DELAY = 0.04;

export default function TechnologiesSection() {
  return (
    <div className="flex min-h-0 flex-col gap-y-6">
      <BlurFade delay={BLUR_FADE_DELAY * 5}>
        <h2 className="text-xl font-bold">Technologies</h2>
      </BlurFade>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-5">
        {DATA.technologies.map((tech, index) => {
          const Icon = TECH_ICONS[tech.id]?.icon;
          return (
            <BlurFade key={tech.id} delay={BLUR_FADE_DELAY * 5.5 + index * 0.03}>
              <div className="group flex flex-col items-center gap-3 text-center">
                {Icon && (
                  <Icon
                    className="size-10 transition-transform duration-300 group-hover:-translate-y-1"
                    aria-hidden
                  />
                )}
                <span className="text-sm font-medium text-foreground">{tech.name}</span>
              </div>
            </BlurFade>
          );
        })}
      </div>
    </div>
  );
}
