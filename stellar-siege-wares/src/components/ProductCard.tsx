import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye } from "lucide-react";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  status: string;
  category_name?: string;
  starting_price?: number;
};

export default function ProductCard({ product, index = 0 }: { product: ProductCardData; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to={`/product/${product.slug}`}
        className="group relative block overflow-hidden rounded-2xl glass card-hover"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/30 to-accent/20 text-4xl font-display font-black text-gradient">
              {product.name.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          <div className="absolute left-3 top-3 flex gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${product.status === "active" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>
              {product.status === "active" ? "● In Stock" : "Inactive"}
            </span>
          </div>
          {product.category_name && (
            <span className="absolute right-3 top-3 rounded-full glass-strong px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-glow">
              {product.category_name}
            </span>
          )}
          <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full glass-strong opacity-0 transition-opacity group-hover:opacity-100">
            <Eye className="h-4 w-4" />
          </div>
        </div>
        <div className="p-5">
          <h3 className="font-heading text-lg font-bold text-foreground">{product.name}</h3>
          {product.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
          )}
          <div className="mt-4 flex items-end justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Starting at</div>
              <div className="font-display text-2xl font-black text-gradient">
                ${product.starting_price?.toFixed(2) ?? "—"}
              </div>
            </div>
            <span className="rounded-lg bg-primary/15 px-3 py-2 text-xs font-semibold text-primary-glow transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              View →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
