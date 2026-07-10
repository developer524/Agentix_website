import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { News } from "@/components/News";
import { Footer } from "@/components/Footer";
import { Stack } from "@/components/Stack";
import { GlobeSection } from "@/components/GlobeSection";
import { ZoomReveal } from "@/components/ZoomReveal";
import { WomoBrief } from "@/components/WomoBrief";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-white dark:bg-black">
      <Header />
      <div className="h-[72px]" aria-hidden />
      <Stack layer={1} className="stack-hero">
        <Hero />
      </Stack>
      <Stack layer={2}>
        <GlobeSection />
      </Stack>
      <ZoomReveal />

      <div className="relative z-[4]">
        <div className="bg-white dark:bg-black">
          <WomoBrief />
        </div>
        <News />
        <Footer />
      </div>
    </main>
  );
}
