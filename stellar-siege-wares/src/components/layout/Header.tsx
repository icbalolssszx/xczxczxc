import { Link, NavLink } from "react-router-dom";
import { useRealtimeTable, useSiteSetting } from "@/hooks/use-realtime";
import { useState } from "react";
import { Menu, X, Sparkles } from "lucide-react";

export default function Header() {
  const brand = useSiteSetting<{ name: string; logo_url: string }>("brand", { name: "StellaWare", logo_url: "" });
  const { data: navLinks } = useRealtimeTable<{ id: string; label: string; href: string; enabled: boolean; sort_order: number }>(
    "nav_links",
    { order: "sort_order" }
  );
  const links = navLinks.filter((l) => l.enabled);
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 glass-strong">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 group">
          {brand.logo_url ? (
            <img src={brand.logo_url} alt={brand.name} className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          )}
          <span className="font-display text-xl font-black tracking-wider text-gradient transition-transform group-hover:scale-105">
            {brand.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.id}
              to={l.href}
              className={({ isActive }) =>
                `relative rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex">
          <Link to="/order-tracking" className="btn-hero inline-flex items-center rounded-md px-5 py-2 text-sm">
            Track Order
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="md:hidden rounded-md p-2 text-foreground">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-card md:hidden">
          <div className="flex flex-col p-4">
            {links.map((l) => (
              <NavLink
                key={l.id}
                to={l.href}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm ${isActive ? "bg-secondary text-foreground" : "text-muted-foreground"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link to="/order-tracking" onClick={() => setOpen(false)} className="btn-hero mt-2 rounded-md px-4 py-2 text-center text-sm">
              Track Order
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
