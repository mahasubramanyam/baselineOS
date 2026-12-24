import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GitPullRequest,
  Lock,
  Play,
  ServerCog,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Badge, Card, KpiCard, SectionTitle, Terminal } from "@/components/ui";
import { ENVIRONMENTS, TOTALS } from "@/lib/data";

const FLOW = [
  { icon: GitPullRequest, title: "PR merged", desc: "Change reviewed & approved" },
  { icon: Play, title: "Terraform Plan", desc: "plan -detailed-exitcode" },
  { icon: Lock, title: "State Lock", desc: "S3 + DynamoDB lock" },
  { icon: ServerCog, title: "Provision", desc: "VPC + EKS clusters" },
  { icon: ShieldCheck, title: "Ansible Harden", desc: "SSH · sysctl · UFW · TLS" },
  { icon: Workflow, title: "Puppet Enforce", desc: "site.pp every 30 min" },
  { icon: CheckCircle2, title: "Drift Check", desc: "Cron · exit 0 = in-sync" },
];

const RECENT_LOG = [
  "$ terraform plan -detailed-exitcode -no-color   # env=prod",
  "No changes. Your infrastructure matches the configuration.",
  "exit code: 0  (IN-SYNC)",
  "",
  "$ puppet apply --noop puppet/manifests/site.pp",
  "Notice: Finished catalog run in 1.42 seconds · 0 changes detected",
  "",
  "$ ansible-playbook -i inventory.ini ansible/site.yml --check",
  "prod-node-01 : ok=18 changed=0 skipped=2",
  "prod-node-02 : ok=18 changed=0 skipped=2",
  "staging-node-01 : ok=17 changed=1 skipped=2   <-- UFW drift flagged",
];

export default function Home() {
  return (
    <div className="space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            BaselineOS Command Center
          </h1>
          <Badge tone="emerald">In-Sync</Badge>
          <Badge tone="cyan">plan exit 0</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          One version-controlled factory for networks, Kubernetes, OS hardening, and continuous
          drift enforcement — across dev, staging, and prod. Every manual console edit becomes a
          detectable, reviewable, auto-remediable event.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Managed nodes" value={String(TOTALS.managedNodes)} sub="EKS nodes across 3 envs" />
        <KpiCard label="Compliance score" value={`${TOTALS.compliance}%`} sub="Ansible + Puppet baselines" tone="text-emerald-300" />
        <KpiCard label="Active environments" value={String(TOTALS.activeEnvs)} sub="dev · staging · prod" />
        <KpiCard label="Drift events caught" value={String(TOTALS.driftCaught)} sub="Out-of-band edits detected" tone="text-amber-300" />
      </section>

      <section>
        <SectionTitle sub="The declarative pipeline — nothing reaches a host without passing every stage.">
          Architecture Flow
        </SectionTitle>
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
            {FLOW.map((step, i) => (
              <div key={step.title} className="flex flex-1 items-center gap-2">
                <div className="flex-1 rounded-lg border border-line bg-panel2 px-3 py-3.5 text-center">
                  <step.icon className="mx-auto h-5 w-5 text-emerald-300" />
                  <p className="mt-2 text-[13px] font-medium text-zinc-100">{step.title}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-zinc-500">{step.desc}</p>
                </div>
                {i < FLOW.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-zinc-600 lg:block" />
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 font-mono text-[11px] text-zinc-500">
            Secrets: Vault / SSM injected at runtime · 0 plaintext in repo · Drift (exit 2) opens a
            remediation PR automatically
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SectionTitle>Live convergence log</SectionTitle>
          <Terminal lines={RECENT_LOG} title="baselineos — last scheduled runs" />
        </div>
        <div className="lg:col-span-2">
          <SectionTitle>Environment health</SectionTitle>
          <div className="space-y-3">
            {ENVIRONMENTS.map((env) => (
              <Link key={env.id} href="/environments" className="block">
                <Card className="p-4 transition hover:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-medium text-zinc-100">{env.label}</span>
                    <Badge tone={env.compliance === 100 ? "emerald" : "amber"}>
                      {env.compliance}% compliant
                    </Badge>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-panel2">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${env.compliance}%` }}
                    />
                  </div>
                  <p className="mt-2.5 font-mono text-[11px] text-zinc-500">
                    {env.vpcCidr} · k8s {env.k8sVersion} · {env.managedNodes} nodes ·{" "}
                    {env.driftEvents} drift events
                  </p>
                </Card>
              </Link>
            ))}
          </div>
          <Link
            href="/drift"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-200 transition hover:bg-amber-500/20"
          >
            Try the drift simulator <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
