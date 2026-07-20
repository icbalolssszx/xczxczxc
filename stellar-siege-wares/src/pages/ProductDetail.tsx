import { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { motion } from "framer-motion";
import { Check, ArrowLeft, Tag } from "lucide-react";

export default function ProductDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { data: products } = useRealtimeTable<any>("products");
  const { data: categories } = useRealtimeTable<any>("categories");
  const { data: durations } = useRealtimeTable<any>("product_durations", { order: "sort_order" });

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const cat = product ? categories.find((c) => c.id === product.category_id) : null;
  const ds = useMemo(() => durations.filter((d) => d.product_id === product?.id && d.enabled), [durations, product]);

  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [gIdx, setGIdx] = useState(0);

  useEffect(() => {
    if (ds.length && !selectedDuration) setSelectedDuration(ds[0].id);
  }, [ds, selectedDuration]);

  if (products.length === 0) {
    return <div className="mx-auto max-w-7xl px-6 py-20 text-center text-muted-foreground">Loading...</div>;
  }
  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <div className="font-display text-4xl text-gradient">404</div>
        <p className="mt-4 text-muted-foreground">Product not found.</p>
        <Link to="/products" className="btn-hero mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm">Back to products</Link>
      </div>
    );
  }

  const gallery = [product.image_url, ...(Array.isArray(product.gallery) ? product.gallery : [])].filter(Boolean) as string[];
  const features = Array.isArray(product.features) ? (product.features as string[]) : [];
  const chosen = ds.find((d) => d.id === selectedDuration);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <button onClick={() => nav(-1)} className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-10 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <div className="aspect-square overflow-hidden rounded-3xl glass">
            {gallery[gIdx] ? (
              <img src={gallery[gIdx]} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-7xl text-gradient">{product.name.charAt(0)}</div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setGIdx(i)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition ${i === gIdx ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.05 }}>
          {cat && (
            <Link to={`/products?category=${cat.slug}`} className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-primary-glow">
              <Tag className="h-3 w-3" /> {cat.name}
            </Link>
          )}
          <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-muted-foreground">{product.description}</p>

          {features.length > 0 && (
            <ul className="mt-6 grid gap-2.5">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Choose duration</div>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
              {ds.map((d) => {
                const price = Number(d.sale_price ?? d.price);
                const onSale = d.sale_price != null && Number(d.sale_price) < Number(d.price);
                const isSel = selectedDuration === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDuration(d.id)}
                    className={`rounded-xl border p-4 text-left transition ${isSel ? "border-primary bg-primary/10 shadow-glow" : "border-border glass hover:border-primary/50"}`}
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{d.label}</div>
                    <div className="mt-1 font-display text-xl font-black text-foreground">${price.toFixed(2)}</div>
                    {onSale && <div className="text-xs text-muted-foreground line-through">${Number(d.price).toFixed(2)}</div>}
                  </button>
                );
              })}
              {ds.length === 0 && <div className="col-span-full text-sm text-muted-foreground">No durations available.</div>}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <button
              disabled={!chosen}
              onClick={() => chosen && nav(`/checkout?product=${product.id}&duration=${chosen.id}`)}
              className="btn-hero flex-1 rounded-xl px-6 py-4 text-base disabled:opacity-50"
            >
              Continue to Checkout
              {chosen && <span className="ml-2 opacity-90">· ${Number(chosen.sale_price ?? chosen.price).toFixed(2)}</span>}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
