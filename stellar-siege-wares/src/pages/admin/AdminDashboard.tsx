import { useRealtimeTable } from "@/hooks/use-realtime";
import { DollarSign, Package, ShoppingBag, Clock, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const { data: orders } = useRealtimeTable<any>("orders", { order: "created_at", ascending: false });
  const { data: products } = useRealtimeTable<any>("products");

  const paid = orders.filter((o) => o.status === "paid" || o.status === "delivered");
  const revenue = paid.reduce((s, o) => s + Number(o.amount_usd || 0), 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const ordersToday = orders.filter((o) => new Date(o.created_at) >= today).length;
  const pending = orders.filter((o) => o.status === "pending").length;
  const active = products.filter((p) => p.status === "active").length;

  const cards = [
    { Icon: DollarSign, label: "Total Revenue", value: `$${revenue.toFixed(2)}` },
    { Icon: ShoppingBag, label: "Total Orders", value: paid.length.toString() },
    { Icon: Clock, label: "Pending", value: pending.toString() },
    { Icon: TrendingUp, label: "Orders Today", value: ordersToday.toString() },
    { Icon: Package, label: "Active Products", value: active.toString() },
  ];

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Live overview — updates in real time.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl glass p-5">
            <c.Icon className="h-5 w-5 text-primary-glow" />
            <div className="mt-3 font-display text-2xl font-black text-gradient">{c.value}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <h2 className="font-heading text-xl font-bold">Recent Orders</h2>
        <div className="mt-4 overflow-hidden rounded-2xl glass">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 10).map((o) => (
                <tr key={o.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
                  <td className="px-4 py-3">{o.product_name} <span className="text-muted-foreground">· {o.duration_label}</span></td>
                  <td className="px-4 py-3">${Number(o.amount_usd).toFixed(2)} {o.crypto_coin}</td>
                  <td className="px-4 py-3"><StatusPill s={o.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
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
