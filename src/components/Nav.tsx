import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const LINKS = [
  { label: "Проекты", href: "#projects" },
  { label: "Студия", href: "#studio" },
  { label: "Услуги", href: "#services" },
  { label: "Контакт", href: "#contact" },
];

export function scrollToHash(href: string) {
  const el = document.querySelector(href);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export default function Nav({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setTimeout(() => scrollToHash(href), open ? 450 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: ready ? 0 : -80 }}
        transition={{ duration: 0.8, ease: [0.33, 1, 0.68, 1], delay: 0.2 }}
        className={`fixed inset-x-0 top-0 z-[80] transition-colors duration-500 ${
          scrolled && !open ? "bg-ink/70 backdrop-blur-md" : ""
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4 md:px-12">
          <button
            onClick={() => go("#top")}
            className="font-display text-sm font-semibold tracking-[0.25em] uppercase"
            aria-label="Наверх"
          >
            Вектор<span className="text-lime">®</span>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <button
                key={l.href}
                onClick={() => go(l.href)}
                className="group relative text-[13px] font-medium tracking-[0.15em] text-bone-dim uppercase transition-colors hover:text-bone"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-lime transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <span className="hidden font-body text-[11px] tracking-[0.2em] text-bone-dim uppercase lg:block">
              Москва — 55.75° N
            </span>
            <button
              onClick={() => setOpen(!open)}
              className="group flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-lime"
              aria-label="Меню"
            >
              <div className="flex flex-col gap-1.5">
                <span
                  className={`h-px w-5 bg-bone transition-transform duration-300 ${
                    open ? "translate-y-[3.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`h-px w-5 bg-bone transition-transform duration-300 ${
                    open ? "-translate-y-[3.5px] -rotate-45" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[75] flex flex-col justify-between bg-ink-soft px-6 pt-28 pb-10 md:px-12"
          >
            <div className="flex flex-col gap-2">
              {LINKS.map((l, i) => (
                <div key={l.href} className="overflow-hidden border-b border-line">
                  <motion.button
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%", transition: { duration: 0.3 } }}
                    transition={{
                      duration: 0.7,
                      ease: [0.33, 1, 0.68, 1],
                      delay: 0.15 + i * 0.07,
                    }}
                    onClick={() => go(l.href)}
                    className="group flex w-full items-baseline gap-4 py-3 text-left"
                  >
                    <span className="font-body text-xs text-lime">0{i + 1}</span>
                    <span className="font-display text-4xl font-medium uppercase transition-colors group-hover:text-lime md:text-6xl">
                      {l.label}
                    </span>
                    <ArrowUpRight
                      className="ml-auto h-6 w-6 text-bone-dim opacity-0 transition-all group-hover:translate-x-1 group-hover:text-lime group-hover:opacity-100"
                      strokeWidth={1.5}
                    />
                  </motion.button>
                </div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap items-end justify-between gap-6 text-sm text-bone-dim"
            >
              <div>
                <p className="mb-1 text-[11px] tracking-[0.25em] uppercase">Почта</p>
                <a href="mailto:hi@vektor.ru" className="text-bone hover:text-lime">
                  hi@vektor.ru
                </a>
              </div>
              <p className="text-[11px] tracking-[0.25em] uppercase">
                © 2025 Студия Вектор
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
