import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import Markdown from "react-markdown";
import HomeTabs from "@/components/home-tabs";
import ContactSection from "@/components/section/contact-section";
import ProjectsSection from "@/components/section/projects-section";
import ResumeSection from "@/components/section/resume-section";
import TechnologiesSection from "@/components/section/technologies-section";
import { AnimatedServices } from "@/components/ui/animated-services";

const BLUR_FADE_DELAY = 0.04;

function AboutPanel() {
  return (
    <>
      <div className="flex min-h-0 flex-col gap-y-4">
        <BlurFade delay={BLUR_FADE_DELAY}>
          <h2 className="text-xl font-bold">About</h2>
        </BlurFade>
        <BlurFade delay={BLUR_FADE_DELAY * 2}>
          <div className="prose max-w-3xl text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
            <Markdown>{DATA.summary}</Markdown>
          </div>
        </BlurFade>
      </div>

      <AnimatedServices
        title="Services"
        description="What I build for service businesses, from booking to follow-up."
        cta={{ label: "Let's work together", href: "/#contact" }}
        data={DATA.services.map((service) => ({
          heading: service.title,
          descp: service.description,
          image: service.image,
          fallbackImage: service.fallbackImage,
        }))}
      />

      <TechnologiesSection />

      <div className="flex min-h-0 flex-col gap-y-4">
        <BlurFade delay={BLUR_FADE_DELAY * 6}>
          <h2 className="text-xl font-bold">Skills</h2>
        </BlurFade>
        <div className="flex flex-wrap gap-2">
          {DATA.skills.map((skill, id) => (
            <BlurFade key={skill.name} delay={BLUR_FADE_DELAY * 7 + id * 0.03}>
              <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2">
                {skill.icon && <skill.icon className="size-4 rounded overflow-hidden object-contain" />}
                <span className="text-foreground text-sm font-medium">{skill.name}</span>
              </div>
            </BlurFade>
          ))}
        </div>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <main className="min-h-dvh flex flex-col gap-8 relative">
      <section id="home">
        <div className="gap-2 gap-y-6 flex flex-col md:flex-row md:items-stretch md:gap-12">
          <div className="gap-2 flex flex-col order-2 md:order-1">
            <BlurFadeText
              delay={BLUR_FADE_DELAY}
              className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
              yOffset={8}
              text={`Hi, I'm ${DATA.name}`}
            />
            <BlurFadeText
              className="text-muted-foreground max-w-2xl md:text-lg lg:text-xl"
              delay={BLUR_FADE_DELAY}
              text={DATA.description}
            />
          </div>
          {/* from md up the photo is as tall as the text beside it, and square */}
          <BlurFade
            delay={BLUR_FADE_DELAY}
            className="order-1 md:order-2 md:aspect-square md:shrink-0 md:self-stretch"
          >
            <Avatar className="size-24 md:size-full border rounded-full shadow-lg ring-4 ring-muted">
              <AvatarImage alt={DATA.name} src={DATA.avatarUrl} className="object-cover" />
              <AvatarFallback>{DATA.initials}</AvatarFallback>
            </Avatar>
          </BlurFade>
        </div>
      </section>

      <HomeTabs
        panels={{
          about: <AboutPanel />,
          resume: <ResumeSection />,
          portfolio: <ProjectsSection />,
          contact: <ContactSection />,
        }}
      />
    </main>
  );
}
