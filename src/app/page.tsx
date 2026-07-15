import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/Hero";
import Shop from "@/components/Shop";

export default function Home() {
  return (
    <SmoothScroll>
      <main>
        <Hero />
        <Shop />
      </main>
    </SmoothScroll>
  );
}
