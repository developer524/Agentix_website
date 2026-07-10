import { Reveal } from "./Reveal";
import { ZoomParallax, type ParallaxImage } from "./ZoomParallax";

type Card = {
  label: string;
  source: string;
  category: string;
  chipColor: string;
  img: string;
  alt: string;
};

const CARDS: Card[] = [
  {
    label: "Decisions at scale",
    source: "Wayve",
    category: "Autonomy",
    chipColor: "#72CE7B",
    img: "/images/news/autonomy.jpg",
    alt: "City street seen from an autonomous vehicle's perspective",
  },
  {
    label: "One model, many tasks",
    source: "DreamerV3",
    category: "Research",
    chipColor: "#5B768E",
    img: "/images/news/research.jpg",
    alt: "Source code on a monitor",
  },
  {
    label: "Build once, reuse",
    source: "NVIDIA Cosmos",
    category: "Platform",
    chipColor: "#AD855B",
    img: "/images/news/platform.jpg",
    alt: "Semiconductor circuit board",
  },
  {
    label: "Risk before exposure",
    source: "JPMorgan Chase",
    category: "Enterprise",
    chipColor: "#A45D83",
    img: "/images/news/enterprise.jpg",
    alt: "Corporate headquarters building",
  },
];

function CardOverlay({ card }: { card: Card }) {
  return (
    <>
      <span className="chip text-white">
        <span className="chip-square" style={{ background: card.chipColor }} />
        {card.category}
      </span>
      <div>
        <h3 className="font-heading text-3xl leading-[1.1] text-white sm:text-4xl lg:text-[42px]">
          {card.label}
        </h3>
        <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.14em] text-white/55 sm:text-[13px]">
          {card.source}
        </p>
      </div>
    </>
  );
}

export function News() {
  const parallaxImages: ParallaxImage[] = CARDS.map((card) => ({
    src: card.img,
    alt: card.alt,
    content: <CardOverlay card={card} />,
  }));

  return (
    <section id="resources" className="relative bg-white isolate">
      <div className="bg-white px-6 pt-16 dark:bg-black sm:px-12 sm:pt-20">
        <div className="mx-auto max-w-[1440px]">
          <Reveal>
            <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">Proof</p>
            <h2 className="font-heading mt-5 text-3xl leading-[1.15] text-black sm:text-[42px] dark:text-[#f5f5f7]">
              The category is here.
            </h2>
            <p className="mt-4 max-w-lg text-[15px] text-mineshaft">
              WoMo brings it to the enterprise.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="relative bg-white">
        <ZoomParallax images={parallaxImages} mode="scatter" />
      </div>
    </section>
  );
}
