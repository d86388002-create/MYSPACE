import { motion } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";

const SOCIALS = ["Behance", "Dribbble", "Telegram", "Instagram"];

export default function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line">
      {/* glow */}
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[50vh] w-[90vw] -translate-x-1/2 rounded-full bg-lime/[0.07] blur-[120px]" />

      <div className="relative px-6 pt-28 pb-10 md:px-12 md:pt-44">
        <div className="mb-10 flex items-center gap-4 md:mb-16">
          <span className="font-body text-xs text-lime">04</span>
          <span className="dash-line w-16 md:w-28" />
          <span className="text-[11px] tracking-[0.3em] text-bone-dim uppercase">
            Контакт
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <motion.h2
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
            className="font-display text-[13vw] leading-[0.95] font-bold uppercase md:text-[9vw]"
          >
            Есть идея
            <span className="text-stroke-lime block">? Расскажите</span>
          </motion.h2>

          <motion.a
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15 }}
            href="mailto:hi@vektor.ru"
            className="group mt-6 inline-flex w-fit items-center gap-4 rounded-full border border-line px-7 py-4 transition-all duration-500 hover:border-lime hover:bg-lime"
          >
            <Mail className="h-5 w-5 text-lime transition-colors group-hover:text-ink" strokeWidth={1.5} />
            <span className="font-body text-base font-semibold tracking-wide md:text-lg">
              hi@vektor.ru
            </span>
            <ArrowUpRight
              className="h-5 w-5 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink"
              strokeWidth={1.5}
            />
          </motion.a>
        </div>

        <div className="mt-24 grid gap-10 border-t border-line pt-10 md:mt-36 md:grid-cols-3">
          <div>
            <p className="mb-3 text-[11px] tracking-[0.25em] text-bone-dim uppercase">
              Соцсети
            </p>
            <ul className="space-y-2">
              {SOCIALS.map((s) => (
                <li key={s}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className="group inline-flex items-center gap-1.5 text-sm text-bone transition-colors hover:text-lime"
                  >
                    {s}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                      strokeWidth={1.5}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[11px] tracking-[0.25em] text-bone-dim uppercase">
              Студия
            </p>
            <p className="text-sm leading-relaxed text-bone">
              Москва, Большая Никитская, 21
              <br />
              <span className="text-bone-dim">Пн–Пт, 10:00 — 19:00</span>
            </p>
          </div>
          <div>
            <p className="mb-3 text-[11px] tracking-[0.25em] text-bone-dim uppercase">
              Навигация
            </p>
            <ul className="space-y-2">
              {[
                ["Проекты", "#projects"],
                ["Студия", "#studio"],
                ["Услуги", "#services"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.querySelector(href);
                      if (el)
                        (
                          window as unknown as {
                            __lenis?: { scrollTo: (t: Element) => void };
                          }
                        ).__lenis?.scrollTo(el);
                    }}
                    className="text-sm text-bone transition-colors hover:text-lime"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[11px] tracking-[0.2em] text-bone-dim uppercase">
          <span>© 2025 Студия «Вектор»</span>
          <span>
            Сделано с <span className="text-lime">движением</span> в Москве
          </span>
        </div>
      </div>
    </footer>
  );
}
