import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const duration = 1500;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      // ease out
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[95] flex flex-col justify-between bg-ink px-6 py-8 md:px-12 md:py-10"
      exit={{ y: "-100%" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex items-center justify-between font-display text-[11px] tracking-[0.3em] text-bone-dim uppercase">
        <span>Вектор</span>
        <span>Цифровая студия</span>
      </div>

      <div className="flex items-end justify-between gap-6">
        <div className="overflow-hidden">
          <motion.p
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: [0.33, 1, 0.68, 1], delay: 0.1 }}
            className="font-display text-sm font-light tracking-[0.2em] text-bone-dim uppercase"
          >
            Загружаем опыт…
          </motion.p>
        </div>
        <span className="font-display text-[18vw] leading-[0.8] font-bold text-lime md:text-[10vw]">
          {count}
          <span className="text-bone">%</span>
        </span>
      </div>

      {/* progress line */}
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-line">
        <motion.div
          className="h-full bg-lime"
          style={{ width: `${count}%` }}
        />
      </div>
    </motion.div>
  );
}
