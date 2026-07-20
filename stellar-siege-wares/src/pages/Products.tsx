import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useRealtimeTable } from "@/hooks/use-realtime";
import ProductCard from "@/components/ProductCard";
import { Search } from "lucide-react";

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const categorySlug = sp.get("category") || "all";
  const [q, setQ] = useState("");

  const { data: products, loading } = useRealtimeTable<any>("products", { order: "sort_order" });
  const { data: categories } = useRealtimeTable<any>("categories", { order: "sort_order" });
  const { data: durations } = useRealtimeTable<any>("product_durations");

  const list = useMemo(() => {
    const cat = categories.find((c) => c.slug === categorySlug);
    return products
      .filter((p) => p.status === "active")
      .filter((p) => !cat || p.category_id === cat.id)
      .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()))
      .map((p) => {
        const c = categories.find((x) => x.id === p.category_id);
        const ds = durations.filter((d) => d.product_id === p.id && d.enabled);
        const min = ds.length ? Math.min(...ds.map((d) => Number(d.sale_price ?? d.price))) : undefined;
        return { ...p, category_name: c?.name, starting_price: min };
      });
  }, [products, categories, durations, categorySlug, q]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Shop</div>
        <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">All Products</h1>
        <p className="mt-2 text-muted-foreground">Browse the StellaWare catalog. Updates live as inventory changes.</p>
      </div>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl glass py-3 pl-10 pr-4 text-sm outline-none focus:border-primary"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSp({})}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              categorySlug === "all" ? "bg-gradient-to-r from-primary to-accent text-white shadow-glow" : "glass text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {categories.filter((c) => c.enabled).map((c) => (
            <button
              key={c.id}
              onClick={() => setSp({ category: c.slug })}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                categorySlug === c.slug ? "bg-gradient-to-r from-primary to-accent text-white shadow-glow" : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground py-20">Loading products...</div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl glass p-16 text-center text-muted-foreground">No products found.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
