import { GlassButton } from "./GlassButton";
import { Reveal } from "./Reveal";

export function Cta() {
  return (
    <section id="cta" className="section-inset bg-white pb-0">
      <div className="relative overflow-hidden rounded-t-2xl bg-[linear-gradient(135deg,#f5f0ff_0%,#ede4f7_45%,#f8f4fc_100%)] px-6 py-20 sm:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] items-center gap-14 lg:grid-cols-[520px_1fr]">
          <Reveal>
            <h2 className="font-heading text-4xl leading-[1.08] text-black sm:text-[52px]">
              From confident narrator to accountable operator.
            </h2>
            <p className="mt-8 max-w-md text-[16px] leading-[1.65] text-black/85">
              The next era of enterprise AI requires more than a more
              articulate assistant. It requires an organization able to examine
              its own future before committing to it, and to rely on automation
              that acts as an accountable operator rather than a confident
              narrator.
            </p>
            <GlassButton href="#" variant="light" className="mt-10">
              Talk to the team about the WoMo Labs World Model
            </GlassButton>
          </Reveal>

          <Reveal delay={150}>
            <div className="relative h-[260px] overflow-hidden rounded-xl sm:h-[340px] lg:h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cta-visual.png"
                alt="Team reviewing AI dashboards in a modern office"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
