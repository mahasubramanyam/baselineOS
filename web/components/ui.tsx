import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-line bg-panel", className)}>{children}</div>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-semibold tracking-tight text-zinc-100">{children}</h2>
      {sub && <p className="mt-1 text-sm text-zinc-500">{sub}</p>}
    </div>
  );
}

type Tone = "emerald" | "amber" | "red" | "cyan" | "zinc";

const toneClasses: Record<Tone, string> = {
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  red: "border-red-500/30 bg-red-500/10 text-red-300",
  cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  zinc: "border-line bg-panel2 text-zinc-300",
};

export function Badge({ tone = "zinc", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        toneClasses[tone],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Terminal({ lines, title }: { lines: string[]; title?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#0A0A0A]">
      {title && (
        <div className="flex items-center gap-2 border-b border-line px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="ml-2 font-mono text-xs text-zinc-500">{title}</span>
        </div>
      )}
      <div className="max-h-96 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed">
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith("+") && !line.startsWith("+++")
                ? "text-emerald-300"
                : line.startsWith("-") && !line.startsWith("---")
                  ? "text-red-300"
                  : line.includes("Plan:") || line.includes("exit code")
                    ? "text-cyan-300"
                    : line.startsWith("#") || line.startsWith("~")
                      ? "text-zinc-200"
                      : "text-zinc-400"
            }
          >
            {line || "\u00A0"}
          </div>
        ))}
      </div>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  sub,
  tone = "text-zinc-100",
}: {
  label: string;
  value: string;
  sub: string;
  tone?: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <p className={cn("mt-2 text-3xl font-semibold tracking-tight", tone)}>{value}</p>
      <p className="mt-1.5 text-xs text-zinc-500">{sub}</p>
    </Card>
  );
}
