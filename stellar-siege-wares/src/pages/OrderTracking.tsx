import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Clock, AlertCircle, Package } from "lucide-react";

export default function OrderTracking() {
  const { orderNumber: param } = useParams();
  const nav = useNavigate();
  const [search, setSearch] = useState(param || "");
  const [order, setOrder] = useState<any>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (param) lookup(param);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [param]);

  const lookup = async (num: string) => {
    setLoading(true);
    setSearched(true);
    const { data } = await supabase.from("orders").select("*").eq("order_number", num.trim().toUpperCase()).maybeSingle();
    setOrder(data);
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-8 text-center">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Tracking</div>
        <h1 className="mt-2 font-heading text-4xl font-bold">Order Status</h1>
        <p className="mt-2 text-muted-foreground">Enter your order number to view real-time status.</p>
      </div>

      <div className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="SW-XXXXXXXXXX"
          className="flex-1 rounded-xl glass px-4 py-3 font-mono text-sm uppercase outline-none focus:border-primary"
        />
        <button
          onClick={() => { nav(`/order-tracking/${search.trim().toUpperCase()}`); lookup(search); }}
          className="btn-hero rounded-xl px-6 py-3 text-sm"
        >
          Track
        </button>
      </div>

      {loading && <div className="mt-8 text-center text-muted-foreground">Searching...</div>}

      {searched && !loading && !order && (
        <div className="mt-8 rounded-xl glass p-6 text-center text-muted-foreground">No order found with that number.</div>
      )}

      {order && (
        <div className="mt-8 rounded-2xl glass-strong p-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Order</div>
              <div className="font-mono text-lg">{order.order_number}</div>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Product</span><span className="font-semibold">{order.product_name}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Duration</span><span className="font-semibold">{order.duration_label}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">${Number(order.amount_usd).toFixed(2)} ({order.crypto_coin})</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Placed</span><span>{new Date(order.created_at).toLocaleString()}</span></div>
          </div>
          {order.status === "delivered" && order.delivery_info && (
            <div className="mt-5 rounded-xl border border-success/30 bg-success/10 p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-success">Delivery</div>
              <pre className="mt-2 whitespace-pre-wrap break-all text-sm">{order.delivery_info}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: any = {
    pending: { Icon: Clock, label: "Awaiting Payment", cls: "bg-primary/20 text-primary-glow" },
    paid: { Icon: CheckCircle2, label: "Confirmed", cls: "bg-success/20 text-success" },
    delivered: { Icon: Package, label: "Delivered", cls: "bg-success/20 text-success" },
    cancelled: { Icon: AlertCircle, label: "Cancelled", cls: "bg-destructive/20 text-destructive-foreground" },
  };
  const s = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>
      <s.Icon className="h-3.5 w-3.5" /> {s.label}
    </span>
  );
}
