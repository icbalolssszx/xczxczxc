import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useRealtimeTable, useSiteSetting } from "@/hooks/use-realtime";
import ProductCard from "@/components/ProductCard";
import { ShieldCheck, Zap, Lock, Users } from "lucide-react";

export default function Home() {
  const hero = useSiteSetting<{ title: string; subtitle: string; cta_text: string; cta_link: string; background_image: string }>(
    "hero",
    { title: "PLAY SMARTER NOT HARDER", subtitle: "WATCH THEM RAGE QUIT", cta_text: "Browse Products", cta_link: "/products", background_image: "" }
  );
  const stats = useSiteSetting<{ items: { label: string; value: string }[] }>("stats", { items: [] });

  const { data: products } = useRealtimeTable<any>("products", { order: "sort_order" });
  const { data: durations } = useRealtimeTable<any>("product_durations");
  const { data: categories } = useRealtimeTable<any>("categories", { order: "sort_order" });

  const featured = products.filter((p) => p.status === "active" && p.featured).slice(0, 6);
  const enrich = (p: any) => {
    const cat = categories.find((c) => c.id === p.category_id);
    const ds = durations.filter((d) => d.product_id === p.id && d.enabled);
    const min = ds.length ? Math.min(...ds.map((d) => Number(d.sale_price ?? d.price))) : undefined;
    return { ...p, category_name: cat?.name, starting_price: min };
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        {hero.background_image && (
          <div
            className="absolute inset-0 opacity-30"
            style={{ background: `url(${hero.background_image}) center/cover no-repeat` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 md:pb-32 md:pt-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-widest text-primary-glow">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              Servers Online · Undetected
            </div>
            <h1 className="font-display text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
              <span className="block text-foreground">{hero.title}</span>
              <span className="mt-3 block text-gradient">{hero.subtitle}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">
              Premium Rainbow Six Siege cheats, unlockers, and HWID spoofers used by the top 1%.
              Crypto-only checkout. Lightning fast delivery after confirmation.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to={hero.cta_link || "/products"} className="btn-hero rounded-xl px-7 py-3.5 text-sm">
                {hero.cta_text || "Browse Products"}
              </Link>
              <a
                href="#featured"
                className="rounded-xl glass px-7 py-3.5 text-sm font-semibold text-foreground transition hover:border-primary"
              >
                See Featured
              </a>
            </div>
          </motion.div>

          {/* trust row */}
          <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { Icon: ShieldCheck, title: "Undetected", desc: "Multi-layer protection" },
              { Icon: Zap, title: "Instant Delivery", desc: "After payment confirmation" },
              { Icon: Lock, title: "HWID Safe", desc: "Streamproof overlay" },
              { Icon: Users, title: "24/7 Support", desc: "Discord assistance" },
            ].map(({ Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.08 }}
                className="rounded-2xl glass p-4"
              >
                <Icon className="h-5 w-5 text-primary-glow" />
                <div className="mt-2 text-sm font-bold text-foreground">{title}</div>
                <div className="text-xs text-muted-foreground">{desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      {stats.items?.length > 0 && (
        <section className="border-y border-border bg-card/40">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
            {stats.items.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="text-center"
              >
                <div className="font-display text-3xl font-black text-gradient md:text-4xl">{s.value}</div>
                <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary-glow">Browse by category</div>
            <h2 className="mt-2 font-heading text-3xl font-bold md:text-4xl">Categories</h2>
          </div>
          <Link to="/categories" className="text-sm text-muted-foreground hover:text-foreground">
            View all →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.filter((c) => c.enabled).slice(0, 6).map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.3) }}
            >
              <Link
                to={`/products?category=${c.slug}`}
                className="group relative block aspect-[16/9] overflow-hidden rounded-2xl glass card-hover"
              >
                {c.image_url && (
                  <img
                    src={c.image_url}
                    alt={c.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-40 transition-all duration-700 group-hover:opacity-60 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="font-heading text-xl font-bold text-foreground">{c.name}</h3>
                  {c.description && <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{c.description}</p>}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section id="featured" className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <div className="text-xs uppercase tracking-widest text-primary-glow">Hand-picked</div>
          <h2 className="mt-2 font-heading text-3xl font-bold md:text-4xl">Featured Products</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={enrich(p)} index={i} />
          ))}
          {featured.length === 0 && (
            <div className="col-span-full rounded-2xl glass p-10 text-center text-muted-foreground">
              No featured products yet. Add some from the admin panel.
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto my-20 max-w-5xl px-6">
        <div className="relative overflow-hidden rounded-3xl glass-strong p-10 text-center md:p-16">
          <div className="absolute inset-0 -z-10 opacity-40" style={{ background: "radial-gradient(60% 60% at 50% 50%, color-mix(in oklab, var(--color-primary) 35%, transparent), transparent)" }} />
          <h3 className="font-display text-3xl font-black md:text-5xl">READY TO DOMINATE?</h3>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Join thousands of players who play smarter — not harder. Crypto checkout, fast delivery.</p>
          <Link to="/products" className="btn-hero mt-8 inline-flex rounded-xl px-7 py-3.5 text-sm">
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  );
}
