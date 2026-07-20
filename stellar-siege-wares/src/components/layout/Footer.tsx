import { Link } from "react-router-dom";
import { useSiteSetting } from "@/hooks/use-realtime";
import { DiscIcon as Discord } from "lucide-react";

type Footer = {
  text: string;
  discord_url: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
};

export default function Footer() {
  const f = useSiteSetting<Footer>("footer", { text: "", discord_url: "", columns: [] });
  return (
    <footer className="mt-24 border-t border-border bg-card/40 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl font-black text-gradient">STELLAWARE</div>
          <p className="mt-3 text-sm text-muted-foreground">Premium Rainbow Six Siege services. Crypto only. Instant delivery after manual confirmation.</p>
          {f.discord_url && (
            <a href={f.discord_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-md glass px-3 py-2 text-sm text-foreground hover:text-primary-glow transition">
              <Discord className="h-4 w-4" /> Join our Discord
            </a>
          )}
        </div>
        {(f.columns || []).map((col, i) => (
          <div key={i}>
            <div className="text-xs font-semibold uppercase tracking-widest text-primary-glow">{col.title}</div>
            <ul className="mt-3 space-y-2">
              {col.links.map((l, j) => (
                <li key={j}>
                  <Link to={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">{f.text}</div>
    </footer>
  );
}
