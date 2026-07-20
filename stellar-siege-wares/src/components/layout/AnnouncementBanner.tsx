import { useRealtimeTable } from "@/hooks/use-realtime";
import { Megaphone } from "lucide-react";

export default function AnnouncementBanner() {
  const { data } = useRealtimeTable<{ id: string; message: string; enabled: boolean; sort_order: number }>(
    "announcements",
    { order: "sort_order" }
  );
  const active = data.filter((a) => a.enabled);
  if (!active.length) return null;
  return (
    <div className="relative z-30 overflow-hidden border-b border-primary/30 bg-gradient-to-r from-primary/15 via-accent/15 to-primary/15 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-2 text-xs text-foreground/90">
        <Megaphone className="h-3.5 w-3.5 text-primary-glow shrink-0" />
        <div className="flex-1 truncate">{active.map((a) => a.message).join("   •   ")}</div>
      </div>
    </div>
  );
}
