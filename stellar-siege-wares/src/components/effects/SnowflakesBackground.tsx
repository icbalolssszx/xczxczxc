import { useEffect, useMemo, useState } from "react";

type Flake = { id: number; left: number; size: number; duration: number; delay: number; opacity: number };

export default function SnowflakesBackground() {
  const [enabled, setEnabled] = useState(true);
  const flakes = useMemo<Flake[]>(() => {
    return Array.from({ length: 45 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 2 + Math.random() * 5,
      duration: 9 + Math.random() * 14,
      delay: Math.random() * 12,
      opacity: 0.35 + Math.random() * 0.55,
    }));
  }, []);

  useEffect(() => {
    setEnabled(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="absolute top-0 block rounded-full"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            background: "white",
            boxShadow: "0 0 8px rgba(180,140,255,0.65)",
            opacity: f.opacity,
            animation: `snow-fall ${f.duration}s linear ${f.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
