import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Manifesto from "./components/Manifesto";
import Projects from "./components/Projects";
import Services from "./components/Services";
import Footer from "./components/Footer";

export default function App() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    let raf: number;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = loaded ? "" : "hidden";
  }, [loaded]);

  return (
    <div className="noise min-h-screen bg-ink text-bone">
      <Cursor />

      <AnimatePresence>
        {!loaded && <Preloader onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      <Nav ready={loaded} />

      <main>
        <Hero ready={loaded} />
        <Marquee
          items={["Дизайн", "Разработка", "Брендинг", "Моушн", "WebGL", "Стратегия"]}
        />
        <Manifesto />
        <Projects />
        <Marquee
          slow
          outline
          items={["Проекты", "Которые запоминаются", "Проекты", "Которые запоминаются"]}
        />
        <Services />
      </main>

      <Footer />
    </div>
  );
}
