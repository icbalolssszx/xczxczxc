import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Checkout() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const productId = sp.get("product");
  const durationId = sp.get("duration");

  const { data: products } = useRealtimeTable<any>("products");
  const { data: durations } = useRealtimeTable<any>("product_durations");
  const { data: wallets } = useRealtimeTable<any>("crypto_wallets", { order: "sort_order" });
  const { data: paymentMethods } = useRealtimeTable<any>("payment_methods", { order: "sort_order" });

  const product = useMemo(() => products.find((p) => p.id === productId), [products, productId]);
  const duration = useMemo(() => durations.find((d) => d.id === durationId), [durations, durationId]);
  const enabledWallets = wallets.filter((w) => w.enabled && w.address);
  const enabledMethods = paymentMethods.filter((m) => m.enabled);

  const [contact, setContact] = useState("");
  const [contactMethod, setContactMethod] = useState("discord");
  // selection encoded as `crypto:BTC` or `method:<id>`
  const [selection, setSelection] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selection) return;
    if (enabledWallets[0]) setSelection(`crypto:${enabledWallets[0].symbol}`);
    else if (enabledMethods[0]) setSelection(`method:${enabledMethods[0].id}`);
  }, [enabledWallets, enabledMethods, selection]);

  if (!productId || !durationId) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="text-muted-foreground">No product selected.</p>
        <Link to="/products" className="btn-hero mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm">Browse products</Link>
      </div>
    );
  }
  if (!product || !duration) {
    return <div className="mx-auto max-w-2xl px-6 py-20 text-center text-muted-foreground">Loading...</div>;
  }

  const amount = Number(duration.sale_price ?? duration.price);
  const [selKind, selKey] = selection.split(":");
  const wallet = selKind === "crypto" ? enabledWallets.find((w) => w.symbol === selKey) : null;
  const method = selKind === "method" ? enabledMethods.find((m) => m.id === selKey) : null;
  const hasAnyOption = enabledWallets.length > 0 || enabledMethods.length > 0;

  const submit = async () => {
    if (!contact.trim()) return toast.error("Please enter a contact (Discord/email)");
    if (!wallet && !method) return toast.error("Choose a payment option");
    setSubmitting(true);
    const payload: any = {
      product_id: product.id,
      product_name: product.name,
      duration_label: duration.label,
      amount_usd: amount,
      customer_contact: contact.trim(),
      contact_method: contactMethod,
      status: "pending",
    };
    if (wallet) {
      payload.payment_type = "crypto";
      payload.crypto_coin = wallet.symbol;
      payload.wallet_address = wallet.address;
    } else if (method) {
      payload.payment_type = "custom";
      payload.crypto_coin = method.name;
      payload.wallet_address = method.link || "";
      payload.notes = method.instructions || null;
    }
    const { data, error } = await supabase.from("orders").insert(payload).select().single();
    setSubmitting(false);
    if (error || !data) return toast.error(error?.message || "Failed to create order");
    nav(`/payment/${data.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Checkout</div>
        <h1 className="mt-2 font-heading text-4xl font-bold">Review & Pay</h1>
      </div>

      <div className="rounded-2xl glass-strong p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <div className="font-heading text-lg font-bold">{product.name}</div>
            <div className="text-sm text-muted-foreground">{duration.label}</div>
          </div>
          <div className="font-display text-3xl font-black text-gradient">${amount.toFixed(2)}</div>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Contact method</label>
            <div className="mt-2 flex gap-2">
              {["discord", "email", "telegram"].map((m) => (
                <button key={m} onClick={() => setContactMethod(m)} className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${contactMethod === m ? "bg-primary text-primary-foreground" : "glass text-muted-foreground"}`}>{m}</button>
              ))}
            </div>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={contactMethod === "discord" ? "yourname#0000 or @yourname" : contactMethod === "email" ? "you@example.com" : "@yourhandle"}
              className="mt-2 w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <p className="mt-1 text-xs text-muted-foreground">We'll deliver the product here after payment is confirmed.</p>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Pay with</label>
            <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3">
              {!hasAnyOption && (
                <div className="col-span-full rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive-foreground">
                  No payment methods are configured yet. Please contact support.
                </div>
              )}
              {enabledWallets.map((w) => {
                const key = `crypto:${w.symbol}`;
                return (
                  <button
                    key={w.id}
                    onClick={() => setSelection(key)}
                    className={`rounded-xl border p-3 text-left transition ${selection === key ? "border-primary bg-primary/10" : "border-border glass hover:border-primary/50"}`}
                  >
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">{w.network || w.coin}</div>
                    <div className="font-display text-lg font-black">{w.symbol}</div>
                  </button>
                );
              })}
              {enabledMethods.map((m) => {
                const key = `method:${m.id}`;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelection(key)}
                    className={`rounded-xl border p-3 text-left transition ${selection === key ? "border-primary bg-primary/10" : "border-border glass hover:border-primary/50"}`}
                  >
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Custom</div>
                    <div className="font-display text-lg font-black">{m.name}</div>
                    {m.description && <div className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{m.description}</div>}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={submit}
            disabled={submitting || !hasAnyOption}
            className="btn-hero mt-2 inline-flex w-full items-center justify-center rounded-xl px-6 py-4 text-base disabled:opacity-50"
          >
            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Generate Payment
          </button>
          <p className="text-xs text-muted-foreground text-center">
            By placing this order you agree to our <Link to="/terms" className="underline">Terms of Service</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
