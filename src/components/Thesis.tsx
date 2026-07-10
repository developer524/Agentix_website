import { Reveal } from "./Reveal";

export function Thesis() {
  return (
    <section id="platform" className="bg-white px-6 py-24 sm:px-12 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[360px_1fr] lg:gap-20">
          <Reveal>
            <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">
              Our thesis — why now
            </p>
            <h2 className="font-heading mt-5 text-3xl leading-[1.2] text-black sm:text-[38px]">
              Agents plan fluently. They cannot foresee the consequences of
              their own actions.
            </h2>
          </Reveal>

          <Reveal delay={140}>
            <div className="space-y-6 text-[16.5px] leading-[1.75] text-mineshaft sm:text-[18px]">
              <p>
                Three years into the generative AI era, most enterprise systems
                are exceptional at manipulating the{" "}
                <em className="text-black">description</em> of a business, but
                hold no persistent, grounded model of the business itself: a
                system with a state, that evolves under rules, and that
                responds to decisions.
              </p>
              <p>
                As companies move from assisting knowledge work toward
                automating consequential decisions, that gap has become the
                binding constraint. Agents plan fluently. They cannot reliably
                foresee the consequences of their own actions, because they
                have no environment in which to test them first.
              </p>
              <p className="font-medium text-black">
                This is not a scale problem or a prompting problem. It is
                architectural.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
