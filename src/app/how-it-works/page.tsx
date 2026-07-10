import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WomoBrief } from "@/components/WomoBrief";

export default function HowItWorksPage() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-white dark:bg-black">
      <Header />
      <div className="h-[72px]" aria-hidden />
      <WomoBrief />
      <Footer />
    </main>
  );
}
