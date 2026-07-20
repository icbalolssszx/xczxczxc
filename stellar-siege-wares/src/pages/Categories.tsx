import { Link } from "react-router-dom";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { motion } from "framer-motion";

export default function Categories() {
  const { data: categories } = useRealtimeTable<any>("categories", { order: "sort_order" });
  const { data: products } = useRealtimeTable<any>("products");

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Browse</div>
        <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">Categories</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.filter((c) => c.enabled).map((c, i) => {
          const count = products.filter((p) => p.category_id === c.id && p.status === "active").length;
          return (
            <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.05 }}>
              <Link to={`/products?category=${c.slug}`} className="group relative block aspect-[5/3] overflow-hidden rounded-2xl glass card-hover">
                {c.image_url && (
                  <img src={c.image_url} alt={c.name} className="absolute inset-0 h-full w-full object-cover opacity-40 transition-all duration-700 group-hover:opacity-60 group-hover:scale-110" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="text-xs uppercase tracking-widest text-primary-glow">{count} product{count !== 1 ? "s" : ""}</div>
                  <h3 className="mt-1 font-heading text-2xl font-bold">{c.name}</h3>
                  {c.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
