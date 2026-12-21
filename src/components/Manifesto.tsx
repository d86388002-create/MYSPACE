import { useEffect, useRef } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  animate,
  useMotionValue,
} from "framer-motion";

function Counter({ to, suffix }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15%" });
  const mv = useMotionValue(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toString();
      },
    });
    return () => controls.stop();
  }, [inView, mv, to]);

  return (
    <span className="font-display text-5xl font-semibold md:text-7xl">
      <span ref={ref}>0</span>
      <span className="text-lime">{suffix}</span>
    </span>
  );
}

const STATS = [
  { value: 120, suffix: "+", label: "проектов запущено" },
  { value: 14, suffix: "", label: "наград и шортлистов" },
  { value: 9, suffix: "", label: "лет в цифровом дизайне" },
  { value: 98, suffix: "%", label: "клиентов возвращаются" },
];

export default function Manifesto() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "end 0.4"],
  });

  const words =
    "Мы верим, что сайт — это не страницы и пиксели, а пространство, где бренд встречается с человеком. Поэтому каждый наш проект — это история, рассказанная движением, светом и точностью до мелочей.".split(
      " "
    );

  return (
    <section id="studio" ref={sectionRef} className="relative px-6 py-28 md:px-12 md:py-44">
      <div className="mb-14 flex items-center gap-4 md:mb-20">
        <span className="font-body text-xs text-lime">01</span>
        <span className="dash-line w-16 md:w-28" />
        <span className="text-[11px] tracking-[0.3em] text-bone-dim uppercase">
          Манифест
        </span>
      </div>

      <p className="max-w-5xl font-display text-2xl leading-[1.5] font-light md:text-4xl md:leading-[1.45]">
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return (
            <Word key={i} progress={scrollYProgress} range={[start, end]}>
              {word}
            </Word>
          );
        })}
      </p>

      <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-32 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="border-t border-line pt-6">
            <Counter to={s.value} suffix={s.suffix} />
            <p className="mt-3 text-[11px] tracking-[0.2em] text-bone-dim uppercase">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
      {"\u00A0"}
    </motion.span>
  );
}
