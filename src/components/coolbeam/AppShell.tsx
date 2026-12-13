import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, Sun, X } from "lucide-react";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/heat", label: "Heat Intelligence" },
  { to: "/carbon", label: "Carbon Optimizer" },
  { to: "/copilot", label: "AI Climate Copilot" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Sun className="size-5" /></span>
            <span className="leading-tight">
              <span className="block font-bold">CoolBeam AI</span>
              <span className="hidden text-xs text-muted-foreground sm:block">Urban Heat & Carbon Optimizer</span>
            </span>
          </Link>
          <nav className="hidden gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
                activeProps={{ className: "bg-secondary text-primary" }}>{n.label}</Link>
            ))}
          </nav>
          <button className="rounded-md p-2 md:hidden" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="flex flex-col border-t px-4 py-2 md:hidden">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: true }} onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
                activeProps={{ className: "bg-secondary text-primary" }}>{n.label}</Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        CoolBeam AI · All figures shown are illustrative sample data, not real measurements.
      </footer>
    </div>
  );
}
