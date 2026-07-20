import { useState } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, X, ExternalLink, Package } from "lucide-react";

export default function AdminOrders() {
  const { data: orders } = useRealtimeTable<any>("orders", { order: "created_at", ascending: false });
  const [filter, setFilter] = useState<string>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [delivery, setDelivery] = useState("");

  const filtered = orders.filter((o) => filter === "all" ? true : filter === "needs_review" ? (o.status === "pending" && o.txid) : o.status === filter);
  const active = orders.find((o) => o.id === activeId);

  const setStatus = async (id: string, status: string, extras: any = {}) => {
    const patch: any = { status, ...extras };
    if (status === "paid") patch.paid_at = new Date().toISOString();
    if (status === "delivered") patch.delivered_at = new Date().toISOString();
    const { error } = await supabase.from("orders").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated");
  };

  return (
    <div className="pb-24">
      <h1 className="font-heading text-3xl font-bold">Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">Live order feed. Orders with a TXID need your manual confirmation.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { v: "all", l: "All" },
          { v: "needs_review", l: "🔔 Needs Review" },
          { v: "pending", l: "Pending" },
          { v: "paid", l: "Paid" },
          { v: "delivered", l: "Delivered" },
          { v: "cancelled", l: "Cancelled" },
        ].map((f) => (
          <button key={f.v} onClick={() => setFilter(f.v)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filter === f.v ? "bg-gradient-to-r from-primary to-accent text-white" : "glass text-muted-foreground hover:text-foreground"}`}>{f.l}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-3">
        {filtered.map((o) => (
          <div key={o.id} className={`rounded-2xl glass p-4 ${o.status === "pending" && o.txid ? "border-2 border-primary/50 shadow-glow" : ""}`}>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{o.order_number}</span>
                  <StatusPill s={o.status} />
                  {o.status === "pending" && o.txid && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-primary-glow animate-pulse">TXID submitted</span>}
                </div>
                <div className="mt-1 text-sm">{o.product_name} <span className="text-muted-foreground">· {o.duration_label}</span></div>
                <div className="text-xs text-muted-foreground">{o.contact_method}: {o.customer_contact}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-xl font-black text-gradient">${Number(o.amount_usd).toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">{o.crypto_coin}</div>
              </div>
              <button onClick={() => { setActiveId(o.id); setDelivery(o.delivery_info || ""); }} className="rounded-lg glass px-3 py-2 text-xs">Manage</button>
            </div>
            {o.txid && (
              <div className="mt-3 rounded-lg bg-secondary/50 p-2 text-xs">
                <span className="text-muted-foreground">TXID:</span> <code className="break-all">{o.txid}</code>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <div className="rounded-2xl glass p-10 text-center text-muted-foreground">No orders match this filter.</div>}
      </div>

      {/* Manage Drawer */}
      {active && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center" onClick={() => setActiveId(null)}>
          <div className="w-full max-w-xl rounded-t-3xl bg-card p-6 md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Order</div>
                <div className="font-mono">{active.order_number}</div>
              </div>
              <button onClick={() => setActiveId(null)} className="rounded-md p-2 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>

            <div className="mt-4 grid gap-2 rounded-xl bg-secondary/40 p-3 text-sm">
              <div><span className="text-muted-foreground">Product: </span>{active.product_name} · {active.duration_label}</div>
              <div><span className="text-muted-foreground">Amount: </span>${Number(active.amount_usd).toFixed(2)} {active.crypto_coin}</div>
              <div><span className="text-muted-foreground">Wallet: </span><code className="text-xs break-all">{active.wallet_address}</code></div>
              <div><span className="text-muted-foreground">Customer: </span>{active.contact_method}: {active.customer_contact}</div>
              {active.txid && <div><span className="text-muted-foreground">TXID: </span><code className="text-xs break-all">{active.txid}</code></div>}
            </div>

            <div className="mt-5">
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Delivery info (key, license, instructions)</label>
              <textarea value={delivery} onChange={(e) => setDelivery(e.target.value)} rows={5} className="mt-1 w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:border-primary" placeholder="Paste the product key, link, or any delivery instructions here..." />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button onClick={() => setStatus(active.id, "paid")} className="rounded-xl bg-success/15 px-4 py-3 text-sm font-semibold text-success hover:bg-success/25"><Check className="mr-1 inline h-4 w-4" /> Mark Paid</button>
              <button onClick={() => setStatus(active.id, "delivered", { delivery_info: delivery })} className="btn-hero rounded-xl px-4 py-3 text-sm"><Package className="mr-1 inline h-4 w-4" /> Deliver to Customer</button>
              <button onClick={() => setStatus(active.id, "cancelled")} className="col-span-2 rounded-xl bg-destructive/15 px-4 py-3 text-sm font-semibold text-destructive-foreground hover:bg-destructive/25">Cancel Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusPill({ s }: { s: string }) {
  const map: any = {
    pending: "bg-primary/15 text-primary-glow",
    paid: "bg-success/15 text-success",
    delivered: "bg-success/15 text-success",
    cancelled: "bg-destructive/15 text-destructive-foreground",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${map[s] || map.pending}`}>{s}</span>;
}
