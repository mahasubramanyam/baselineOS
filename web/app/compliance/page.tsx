"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Search, TriangleAlert } from "lucide-react";
import { Badge, Card, SectionTitle } from "@/components/ui";
import { COMPLIANCE_CHECKS, type ComplianceCheck } from "@/lib/data";
import { cn } from "@/lib/utils";

type Filter = "all" | ComplianceCheck["category"] | "fail";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All checks" },
  { id: "Ansible · base_hardening", label: "base_hardening" },
  { id: "Ansible · docker_runtime", label: "docker_runtime" },
  { id: "Ansible · nginx", label: "nginx" },
  { id: "Puppet · site.pp", label: "Puppet site.pp" },
  { id: "fail", label: "Failures only" },
];

function StatusIcon({ status }: { status: ComplianceCheck["status"] }) {
  if (status === "pass")
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-300">
        <CheckCircle2 className="h-4 w-4" /> Pass
      </span>
    );
  if (status === "fail")
    return (
      <span className="inline-flex items-center gap-1.5 text-red-300">
        <CircleAlert className="h-4 w-4" /> Fail
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-amber-300">
      <TriangleAlert className="h-4 w-4" /> Warn
    </span>
  );
}

export default function CompliancePage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPLIANCE_CHECKS.filter((c) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "fail"
            ? c.status === "fail"
            : c.category === filter;
      const matchesQuery =
        !q ||
        c.check.toLowerCase().includes(q) ||
        c.expected.toLowerCase().includes(q) ||
        c.detail.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [query, filter]);

  const passCount = COMPLIANCE_CHECKS.filter((c) => c.status === "pass").length;
  const warnCount = COMPLIANCE_CHECKS.filter((c) => c.status === "warn").length;
  const failCount = COMPLIANCE_CHECKS.filter((c) => c.status === "fail").length;

  return (
    <div className="space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            OS Hardening &amp; Compliance Matrix
          </h1>
          <Badge tone="emerald">{passCount} passing</Badge>
          {warnCount > 0 && <Badge tone="amber">{warnCount} warning</Badge>}
          {failCount > 0 && <Badge tone="red">{failCount} failing</Badge>}
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Every Ansible role task and Puppet enforcement rule from the repo, with its expected
          state and last convergence time. Puppet re-asserts the baseline every 30 minutes — drift
          here is either flagged by the next run or already queued for remediation.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search checks, expected values, details…"
            className="w-full rounded-lg border border-line bg-panel py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                filter === f.id
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                  : "border-line bg-panel text-zinc-400 hover:text-zinc-100",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <section>
        <SectionTitle sub={`${results.length} of ${COMPLIANCE_CHECKS.length} checks shown`}>
          Hardening matrix
        </SectionTitle>
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-panel2/60">
                <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Check</th>
                <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Source</th>
                <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Expected</th>
                <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Status</th>
                <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Last convergence</th>
              </tr>
            </thead>
            <tbody>
              {results.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0 hover:bg-panel2/50">
                  <td className="px-4 py-3.5">
                    <p className="text-[13.5px] font-medium text-zinc-100">{c.check}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{c.detail}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11.5px] text-zinc-400">{c.category}</td>
                  <td className="px-4 py-3.5 font-mono text-[11.5px] text-zinc-300">{c.expected}</td>
                  <td className="px-4 py-3.5 text-[13px]">
                    <StatusIcon status={c.status} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11.5px] text-zinc-400">{c.lastConverged}</td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-zinc-500">
                    No checks match “{query}”. Try a different search or clear the filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-red-500/30 bg-red-500/5 p-5">
          <p className="text-sm font-medium text-red-200">Failing now</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
            <span className="font-mono text-zinc-200">staging-node-01</span>: UFW manually disabled.
            Puppet <span className="font-mono text-zinc-200">site.pp</span> re-enables it on the next
            30-min run; flagged here so a human still reviews why it was touched.
          </p>
        </Card>
        <Card className="border-amber-500/30 bg-amber-500/5 p-5">
          <p className="text-sm font-medium text-amber-200">Warning</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
            <span className="font-mono text-zinc-200">prod-node-02</span> inherited a wider SSH rule
            than declared. The OS config is Puppet-enforced, but the security group itself needs a
            Terraform remediation PR (see the Drift Simulator).
          </p>
        </Card>
        <Card className="border-emerald-500/30 bg-emerald-500/5 p-5">
          <p className="text-sm font-medium text-emerald-200">How to reproduce</p>
          <p className="mt-1.5 font-mono text-[12px] leading-relaxed text-zinc-400">
            ansible-playbook -i inventory.ini ansible/site.yml --check
            <br />
            puppet apply --noop puppet/manifests/site.pp
          </p>
        </Card>
      </div>
    </div>
  );
}
