import { Asterisk } from "lucide-react";

export default function Marquee({
  items,
  slow = false,
  outline = false,
}: {
  items: string[];
  slow?: boolean;
  outline?: boolean;
}) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-line py-5 md:py-7">
      <div
        className={`flex w-max items-center gap-8 whitespace-nowrap md:gap-12 ${
          slow ? "animate-marquee-slow" : "animate-marquee"
        }`}
      >
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 md:gap-12">
            <span
              className={`font-display text-2xl font-medium uppercase md:text-4xl ${
                outline ? "text-stroke" : "text-bone"
              }`}
            >
              {item}
            </span>
            <Asterisk className="h-6 w-6 text-lime md:h-8 md:w-8" strokeWidth={1.5} />
          </span>
        ))}
      </div>
    </div>
  );
}
