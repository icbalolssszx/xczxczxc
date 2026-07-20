import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Tbl = "site_settings" | "categories" | "products" | "product_durations" | "crypto_wallets" | "payment_methods" | "orders" | "announcements" | "nav_links";

export function useRealtimeTable<T = any>(table: Tbl, options?: { order?: string; ascending?: boolean; filter?: (q: any) => any }) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      let q: any = supabase.from(table).select("*");
      if (options?.order) q = q.order(options.order, { ascending: options?.ascending ?? true });
      if (options?.filter) q = options.filter(q);
      const { data, error } = await q;
      if (cancelled) return;
      if (!error && data) setData(data as T[]);
      setLoading(false);
    };
    load();

    const channel = supabase
      .channel(`rt:${table}:${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => load())
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  return { data, loading };
}

export function useSiteSetting<T = any>(key: string, fallback: T): T {
  const { data } = useRealtimeTable<{ key: string; value: T }>("site_settings");
  const found = data.find((r) => r.key === key);
  return (found?.value as T) ?? fallback;
}
