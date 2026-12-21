import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { scrollToHash } from "./Nav";

const line = {
  hidden: { y: "115%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 1, ease: [0.33, 1, 0.68, 1] as const, delay: 0.15 + i * 0.12 },
  }),
};

export default function Hero({ ready }: { ready: boolean }) {
  const state = ready ? "show" : "hidden";

  return (
    <section id="top" className="relative flex min-h-svh flex-col justify-end overflow-hidden">
      {/* background decor */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-20%] left-1/2 h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-lime/[0.05] blur-[120px]" />
        <div className="absolute top-0 left-1/4 hidden h-full w-px bg-line md:block" />
        <div className="absolute top-0 left-2/3 hidden h-full w-px bg-line md:block" />
        <div className="absolute top-0 right-6 hidden h-full w-px bg-line md:block" />
      </div>

      {/* top meta row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.9 }}
        className="absolute top-24 right-6 left-6 flex items-start justify-between text-[11px] leading-relaxed tracking-[0.2em] text-bone-dim uppercase md:left-12 md:right-12"
      >
        <p className="max-w-[180px]">
          Студия дизайна
          <br />& разработки
        </p>
        <p className="hidden text-right md:block">
          Иммерсивные
          <br />
          веб-опыты — с 2019
        </p>
      </motion.div>

      {/* headline */}
      <div className="relative z-10 px-6 pb-10 md:px-12">
        <div className="mb-8 flex items-center gap-4 md:mb-12">
          <motion.span
            variants={line}
            custom={0}
            initial="hidden"
            animate={state}
            className="h-2 w-2 rounded-full bg-lime"
          />
          <motion.p
            variants={line}
            custom={0}
            initial="hidden"
            animate={state}
            className="text-[11px] tracking-[0.3em] text-bone-dim uppercase"
          >
            Мы делаем то, что запоминают
          </motion.p>
        </div>

        <h1 className="font-display leading-[0.95] font-bold uppercase select-none">
          <span className="block overflow-hidden">
            <motion.span
              variants={line}
              custom={1}
              initial="hidden"
              animate={state}
              className="block text-[13.5vw] md:text-[10.5vw]"
            >
              Создаём
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              variants={line}
              custom={2}
              initial="hidden"
              animate={state}
              className="text-stroke block text-[13.5vw] md:text-[10.5vw]"
            >
              цифровые
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              variants={line}
              custom={3}
              initial="hidden"
              animate={state}
              className="block text-[13.5vw] md:text-[10.5vw]"
            >
              впечатления<span className="text-lime">.</span>
            </motion.span>
          </span>
        </h1>

        {/* bottom row */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8 md:mt-16">
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 24 }}
            transition={{ duration: 0.9, delay: 0.7, ease: [0.33, 1, 0.68, 1] }}
            className="max-w-md text-sm leading-relaxed text-bone-dim md:text-base"
          >
            ВЕКТОР — независимая студия на стыке дизайна, технологий и
            движения. Превращаем смелые идеи в сайты и бренды, которые
            невозможно забыть.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            onClick={() => scrollToHash("#projects")}
            className="group relative flex h-28 w-28 items-center justify-center md:h-36 md:w-36"
            aria-label="Листайте вниз"
          >
            <svg viewBox="0 0 100 100" className="animate-spin-slow absolute inset-0 h-full w-full">
              <defs>
                <path id="circ" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
              </defs>
              <text className="fill-bone-dim font-body text-[8.5px] tracking-[0.28em] uppercase">
                <textPath href="#circ">
                  скролл · вниз · скролл · вниз · скролл ·
                </textPath>
              </text>
            </svg>
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition-colors duration-300 group-hover:border-lime group-hover:bg-lime/10">
              <ArrowDown className="h-4 w-4 text-lime" strokeWidth={1.5} />
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
