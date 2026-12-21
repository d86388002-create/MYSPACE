import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

const SERVICES = [
  {
    title: "Веб-дизайн",
    desc: "Проектируем сайты, в которых каждая деталь работает на впечатление: от сетки и типографики до микровзаимодействий.",
    tags: ["UX/UI", "Арт-дирекшн", "Прототипы", "Дизайн-системы"],
  },
  {
    title: "Разработка",
    desc: "Превращаем макеты в быстрые и живые продукты. WebGL, шейдеры и физика движения — наша любимая часть работы.",
    tags: ["React / Next", "WebGL / Three.js", "GSAP", "Headless CMS"],
  },
  {
    title: "Брендинг",
    desc: "Строим визуальный язык, который выделяет бренд среди похожих: айдентика, нейминг и правила, по которым бренд живёт.",
    tags: ["Айдентика", "Логотип", "Нейминг", "Гайдлайны"],
  },
  {
    title: "Моушн",
    desc: "Оживляем интерфейсы и истории: анимация, 3D-ролики и промо, которые хочется пересматривать.",
    tags: ["2D / 3D", "Lottie", "Промо-ролики", "Шейдерные эффекты"],
  },
];

export default function Services() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="services" className="px-6 py-28 md:px-12 md:py-40">
      <div className="mb-14 flex items-center gap-4 md:mb-20">
        <span className="font-body text-xs text-lime">03</span>
        <span className="dash-line w-16 md:w-28" />
        <span className="text-[11px] tracking-[0.3em] text-bone-dim uppercase">
          Услуги
        </span>
      </div>

      <div className="border-t border-line">
        {SERVICES.map((s, i) => {
          const isOpen = open === i;
          return (
            <div key={s.title} className="border-b border-line">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center gap-6 py-7 text-left md:gap-10 md:py-9"
              >
                <span
                  className={`font-body text-xs transition-colors ${
                    isOpen ? "text-lime" : "text-bone-dim"
                  }`}
                >
                  /0{i + 1}
                </span>
                <h3
                  className={`font-display text-3xl font-medium uppercase transition-all duration-500 md:text-5xl ${
                    isOpen ? "translate-x-2 text-lime md:translate-x-4" : "text-bone group-hover:translate-x-2 md:group-hover:translate-x-4"
                  }`}
                >
                  {s.title}
                </h3>
                <span
                  className={`ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                    isOpen
                      ? "rotate-45 border-lime bg-lime"
                      : "border-line group-hover:border-lime"
                  }`}
                >
                  <Plus
                    className={`h-4 w-4 transition-colors ${
                      isOpen ? "text-ink" : "text-bone"
                    }`}
                    strokeWidth={1.5}
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.33, 1, 0.68, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-6 pb-10 md:grid-cols-[1fr_auto] md:gap-16 md:pl-[4.5rem]">
                      <p className="max-w-xl text-sm leading-relaxed text-bone-dim md:text-base">
                        {s.desc}
                      </p>
                      <div className="flex max-w-xs flex-wrap content-start gap-2">
                        {s.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-line px-4 py-1.5 text-[11px] tracking-[0.15em] text-bone-dim uppercase transition-colors hover:border-lime hover:text-lime"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
