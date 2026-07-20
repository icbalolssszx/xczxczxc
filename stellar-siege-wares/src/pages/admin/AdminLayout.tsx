import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import { adminLogout, isAdmin } from "@/lib/admin-auth";
import { useEffect } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { LayoutDashboard, Package, Layers, ShoppingBag, Wallet, CreditCard, FileText, LogOut, Bell } from "lucide-react";

const items = [
  { to: "/admin/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", Icon: Package },
  { to: "/admin/categories", label: "Categories", Icon: Layers },
  { to: "/admin/orders", label: "Orders", Icon: ShoppingBag },
  { to: "/admin/wallets", label: "Wallets", Icon: Wallet },
  { to: "/admin/payment-methods", label: "Payment Methods", Icon: CreditCard },
  { to: "/admin/content", label: "Site Content", Icon: FileText },
];

export default function AdminLayout() {
  const nav = useNavigate();
  const { data: orders } = useRealtimeTable<any>("orders");
  const pendingPaid = orders.filter((o) => o.status === "pending" && o.txid).length;

  useEffect(() => {
    if (!isAdmin()) nav("/admin", { replace: true });
  }, [nav]);

  if (!isAdmin()) return <Navigate to="/admin" replace />;

  return (
    <div className="relative z-10 flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card/60 backdrop-blur-md md:flex md:flex-col">
        <div className="border-b border-border p-5">
          <div className="font-display text-xl font-black text-gradient">STELLAWARE</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Admin Panel</div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {items.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`
              }
            >
              <span className="flex items-center gap-3"><Icon className="h-4 w-4" /> {label}</span>
              {to === "/admin/orders" && pendingPaid > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">{pendingPaid}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => { adminLogout(); nav("/admin"); }}
          className="flex items-center gap-3 border-t border-border p-4 text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </aside>
      <main className="flex-1 overflow-x-hidden">
        <header className="sticky top-0 z-10 border-b border-border bg-background/80 px-6 py-3 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Control Panel</div>
            {pendingPaid > 0 && (
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary-glow animate-pulse">
                <Bell className="h-3.5 w-3.5" /> {pendingPaid} payment{pendingPaid !== 1 ? "s" : ""} awaiting confirmation
              </div>
            )}
          </div>
        </header>
        <div className="px-6 py-8">
          <Outlet />
        </div>
        {/* mobile bottom nav */}
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 px-2 py-1.5 backdrop-blur md:hidden">
          <div className="flex justify-between">
            {items.slice(0, 5).map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded px-2 py-1.5 text-[10px] ${isActive ? "text-primary-glow" : "text-muted-foreground"}`}>
                <Icon className="h-4 w-4" />{label}
              </NavLink>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
}
