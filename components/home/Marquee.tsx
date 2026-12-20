export default function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-white/10 bg-charcoal py-4" aria-hidden>
      <div className="marquee-track flex w-max items-center gap-9 whitespace-nowrap">
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-9 font-mono text-[0.64rem] uppercase tracking-[0.3em] text-bone/55">
            {item}
            <span className="text-ember">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
