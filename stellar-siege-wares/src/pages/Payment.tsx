import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Copy, CheckCircle2, Clock, AlertCircle, Loader2 } from "lucide-react";

export default function Payment() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [txid, setTxid] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    const load = async () => {
      const { data } = await supabase.from("orders").select("*").eq("id", orderId).maybeSingle();
      setOrder(data);
      if (data?.txid) setTxid(data.txid);
    };
    load();
    const ch = supabase
      .channel(`order:${orderId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${orderId}` }, (p) => {
        setOrder(p.new);
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [orderId]);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const submitTx = async () => {
    if (!txid.trim() || !orderId) return toast.error("Paste your transaction ID");
    setSubmitting(true);
    const { error } = await supabase.from("orders").update({ txid: txid.trim() }).eq("id", orderId);
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Transaction submitted. Admins have been alerted — they'll confirm shortly.");
  };

  if (!order) return <div className="mx-auto max-w-2xl px-6 py-20 text-center text-muted-foreground">Loading order...</div>;

  const StatusBadge = () => {
    if (order.status === "paid" || order.status === "delivered") return <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-semibold text-success"><CheckCircle2 className="h-3.5 w-3.5" /> {order.status === "delivered" ? "Delivered" : "Confirmed"}</span>;
    if (order.status === "cancelled") return <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/20 px-3 py-1 text-xs font-semibold text-destructive-foreground"><AlertCircle className="h-3.5 w-3.5" /> Cancelled</span>;
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary-glow"><Clock className="h-3.5 w-3.5" /> Awaiting Payment</span>;
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-widest text-primary-glow">Payment</div>
          <h1 className="mt-1 font-heading text-3xl font-bold">Order {order.order_number}</h1>
        </div>
        <StatusBadge />
      </div>

      <div className="rounded-2xl glass-strong p-6">
        <div className="grid gap-2 border-b border-border pb-4">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Product</span><span className="font-semibold">{order.product_name}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Duration</span><span className="font-semibold">{order.duration_label}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Amount</span><span className="font-display text-xl font-black text-gradient">${Number(order.amount_usd).toFixed(2)}</span></div>
        </div>

        {order.status === "delivered" && order.delivery_info && (
          <div className="mt-6 rounded-xl border border-success/30 bg-success/10 p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-success">Delivery</div>
            <pre className="mt-2 whitespace-pre-wrap break-all text-sm">{order.delivery_info}</pre>
          </div>
        )}

        {order.status === "pending" && (
          <>
            {order.payment_type === "custom" ? (
              <div className="mt-6">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">
                  Pay ${Number(order.amount_usd).toFixed(2)} via {order.crypto_coin}
                </div>
                {order.wallet_address && (
                  <a
                    href={order.wallet_address}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-hero mt-3 inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm"
                  >
                    Open {order.crypto_coin} payment link →
                  </a>
                )}
                {order.notes && (
                  <div className="mt-4 rounded-xl glass p-4 text-sm whitespace-pre-wrap">
                    {order.notes}
                  </div>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  After purchasing your code/reference on the linked page, paste it below. Admins are notified instantly and will manually confirm your order.
                </p>
              </div>
            ) : (
              <div className="mt-6">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Send exactly ${Number(order.amount_usd).toFixed(2)} worth of {order.crypto_coin} to:</div>
                <div className="mt-2 flex items-center gap-2 rounded-xl glass p-3">
                  <code className="flex-1 break-all text-sm">{order.wallet_address || "(wallet not configured)"}</code>
                  {order.wallet_address && (
                    <button onClick={() => copy(order.wallet_address)} className="rounded-md p-2 hover:bg-secondary"><Copy className="h-4 w-4" /></button>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">After sending, paste your transaction ID (TXID) below. Admins are notified instantly and will manually confirm your order.</p>
              </div>
            )}

            <div className="mt-5">
              <label className="text-xs uppercase tracking-widest text-muted-foreground">
                {order.payment_type === "custom" ? "Payment code / reference" : "Transaction ID"}
              </label>
              <input
                value={txid}
                onChange={(e) => setTxid(e.target.value)}
                placeholder={order.payment_type === "custom" ? "Paste your code or reference here" : "Paste your TXID here"}
                className="mt-2 w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:border-primary"
              />
              <button onClick={submitTx} disabled={submitting} className="btn-hero mt-3 inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm disabled:opacity-50">
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Submit for Confirmation
              </button>
            </div>
          </>
        )}

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link to={`/order-tracking/${order.order_number}`} className="text-sm text-muted-foreground hover:text-foreground">
            Save your order number: <span className="font-mono text-foreground">{order.order_number}</span> →
          </Link>
        </div>
      </div>
    </div>
  );
}
