import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Boxes, GitBranch, HeartPulse, Layers, ShieldCheck, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "BaselineOS — Declarative Infrastructure & Compliance",
  description:
    "Version-controlled infrastructure factory: Terraform provisioning, Ansible hardening, Puppet drift enforcement across dev/staging/prod.",
};

const NAV = [
  { href: "/", label: "Command Center", icon: Boxes },
  { href: "/environments", label: "Environments", icon: Layers },
  { href: "/drift", label: "Drift Simulator", icon: TerminalSquare },
  { href: "/compliance", label: "Compliance Matrix", icon: ShieldCheck },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(inter.variable, jetbrains.variable)}>
      <body className="min-h-screen bg-ink font-sans antialiased">
        <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col lg:flex-row">
          {/* Sidebar (desktop) / top bar (mobile) */}
          <aside className="border-b border-line bg-charcoal lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-3 px-5 py-4 lg:py-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[15px] font-semibold tracking-tight text-zinc-50">BaselineOS</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">declarative infra</p>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible lg:px-3">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-panel2 hover:text-zinc-100"
                >
                  <item.icon className="h-4 w-4 text-zinc-500" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto hidden px-5 pb-6 lg:block">
              <div className="rounded-xl border border-line bg-panel p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  All systems converging
                </div>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-zinc-500">
                  terraform plan → exit 0
                  <br />
                  puppet runinterval 30m
                </p>
                <a
                  href="https://github.com/mahasubramanyam/baselineOS"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100"
                >
                  <GitBranch className="h-3.5 w-3.5" /> mahasubramanyam/baselineOS
                </a>
              </div>
            </div>
          </aside>
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
