import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const PROJECTS = [
  {
    title: "Хром",
    desc: "Иммерсивный лендинг фестиваля медиаискусства",
    tags: ["Web", "Motion"],
    year: "2025",
    img: "/images/project-1.jpg",
    tall: true,
  },
  {
    title: "Форма",
    desc: "Айдентика и сайт современной арт-галереи",
    tags: ["Брендинг", "Сайт"],
    year: "2024",
    img: "/images/project-2.jpg",
    tall: false,
  },
  {
    title: "Поток",
    desc: "Платформа визуализации данных для финтеха",
    tags: ["Продукт", "Дашборд"],
    year: "2024",
    img: "/images/project-3.jpg",
    tall: false,
  },
  {
    title: "Монолит",
    desc: "Цифровой дом архитектурного бюро",
    tags: ["3D", "Архитектура"],
    year: "2023",
    img: "/images/project-4.jpg",
    tall: true,
  },
];

function Card({ p, i }: { p: (typeof PROJECTS)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <motion.a
      ref={ref}
      href="#contact"
      onClick={(e) => e.preventDefault()}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.9, ease: [0.33, 1, 0.68, 1] }}
      className={`group relative block ${p.tall ? "aspect-[3/3.6]" : "aspect-[3/2.6]"} ${
        i % 2 === 1 ? "md:mt-24" : ""
      }`}
      data-hover
    >
      <div className="relative h-full w-full overflow-hidden bg-ink-soft">
        <motion.img
          src={p.img}
          alt={p.title}
          style={{ y }}
          className="absolute inset-0 h-[120%] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-ink/20 transition-opacity duration-500 group-hover:opacity-0" />
        {/* hover index badge */}
        <span className="absolute top-4 left-4 font-body text-[11px] tracking-[0.25em] text-bone/80 uppercase">
          /0{i + 1}
        </span>
        <span className="absolute top-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-lime opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4 text-ink" strokeWidth={2} />
        </span>
      </div>

      <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-4">
        <div>
          <h3 className="font-display text-2xl font-medium uppercase transition-colors duration-300 group-hover:text-lime md:text-3xl">
            {p.title}
          </h3>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-bone-dim">
            {p.desc}
          </p>
        </div>
        <div className="text-right">
          <p className="font-body text-[11px] tracking-[0.2em] text-bone-dim uppercase">
            {p.tags.join(" · ")}
          </p>
          <p className="mt-1 font-body text-[11px] tracking-[0.2em] text-lime">
            {p.year}
          </p>
        </div>
      </div>
    </motion.a>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-28 md:px-12 md:py-40">
      <div className="mb-14 flex items-center gap-4 md:mb-24">
        <span className="font-body text-xs text-lime">02</span>
        <span className="dash-line w-16 md:w-28" />
        <span className="text-[11px] tracking-[0.3em] text-bone-dim uppercase">
          Избранные проекты
        </span>
        <span className="ml-auto hidden font-body text-[11px] tracking-[0.2em] text-bone-dim uppercase md:block">
          2023 — 2025
        </span>
      </div>

      <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 md:gap-y-0">
        {PROJECTS.map((p, i) => (
          <Card key={p.title} p={p} i={i} />
        ))}
      </div>
    </section>
  );
}
