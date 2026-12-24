"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, GitPullRequest, Loader2, Play, RotateCcw, TerminalSquare } from "lucide-react";
import { Badge, Card, SectionTitle, Terminal } from "@/components/ui";
import { cn } from "@/lib/utils";

type Phase = "idle" | "planning" | "drifted" | "remediating" | "insync";

const CLEAN_PLAN = [
  "$ terraform plan -detailed-exitcode -no-color",
  "Acquiring state lock... baselineos-tfstate/dev (DynamoDB)",
  "module.network.aws_vpc.this: Refreshing state... [id=vpc-0a1b2c3d]",
  "module.eks.aws_eks_cluster.this: Refreshing state... [id=baselineos-dev]",
  "",
  "No changes. Your infrastructure matches the configuration.",
  "",
  "exit code: 0  (IN-SYNC)",
];

const DRIFT_PLAN = [
  "$ terraform plan -detailed-exitcode -no-color",
  "Acquiring state lock... baselineos-tfstate/dev (DynamoDB)",
  "module.network.aws_vpc.this: Refreshing state... [id=vpc-0a1b2c3d]",
  "module.eks.aws_eks_cluster.this: Refreshing state... [id=baselineos-dev]",
  "",
  "Terraform will perform the following actions:",
  "",
  "  # module.network.aws_security_group.bastion[0] will be updated in-place",
  "~ resource \"aws_security_group\" \"bastion\" {",
  "      ~ ingress {",
  "          ~ cidr_blocks = [",
  "              - \"10.99.0.0/8\",        # <-- manually opened in AWS console",
  "              + \"203.0.113.10/32\",    # <-- declared bastion/VPN CIDR (Vault-injected)",
  "            ]",
  "          ~ from_port   = 22",
  "            to_port     = 22",
  "            protocol    = \"tcp\"",
  "        }",
  "    }",
  "",
  "Plan: 0 to add, 1 to change, 0 to destroy.",
  "exit code: 2  (DRIFT DETECTED — out-of-band edit)",
];

const REMEDIATION_LOG = [
  "✓ Refreshed state from S3 backend (version 1842)",
  "✓ Generated remediation PR #47: fix(network): revert bastion SG ingress to declared CIDR",
  "#47  revert-bastion-sg-drift  →  main   [checks: drift-check ✓]",
  "✓ Applied: aws_security_group.bastion ingress restored",
  "",
  "$ terraform plan -detailed-exitcode -no-color",
  "No changes. Your infrastructure matches the configuration.",
  "exit code: 0  (IN-SYNC)",
];

export default function DriftPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [visibleLines, setVisibleLines] = useState<string[]>(CLEAN_PLAN);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function streamLines(all: string[], done: () => void) {
    setVisibleLines([]);
    all.forEach((line, i) => {
      timers.current.push(
        setTimeout(() => {
          setVisibleLines((prev) => [...prev, line]);
          if (i === all.length - 1) done();
        }, 90 * (i + 1)),
      );
    });
  }

  function simulateEdit() {
    setPhase("planning");
    streamLines(
      [
        "# Someone opened the AWS console and widened the bastion SG to 10.99.0.0/8 ...",
        "# Running scheduled drift check:",
        ...DRIFT_PLAN,
      ],
      () => setPhase("drifted"),
    );
  }

  function remediate() {
    setPhase("remediating");
    streamLines(REMEDIATION_LOG, () => setPhase("insync"));
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("idle");
    setVisibleLines(CLEAN_PLAN);
  }

  const drifted = phase === "drifted";
  const busy = phase === "planning" || phase === "remediating";

  return (
    <div className="space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Drift Detector
          </h1>
          {phase === "insync" || phase === "idle" ? (
            <Badge tone="emerald">Exit 0 · In-Sync</Badge>
          ) : busy ? (
            <Badge tone="cyan">Running plan…</Badge>
          ) : (
            <Badge tone="amber">Exit 2 · Drift detected</Badge>
          )}
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Simulate an out-of-band console edit, watch{" "}
          <code className="font-mono text-zinc-200">terraform plan -detailed-exitcode</code> catch
          it, then generate the one-click remediation PR that restores exit 0.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card
          className={cn(
            "p-5 transition",
            drifted ? "border-amber-500/50 bg-amber-500/5" : "",
          )}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
            <TerminalSquare className="h-4 w-4 text-cyan-300" /> 1 · Simulate out-of-band edit
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-500">
            Manually widen the bastion security group in the AWS console (10.99.0.0/8), bypassing
            Git entirely.
          </p>
          <button
            onClick={simulateEdit}
            disabled={busy || drifted}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {phase === "planning" ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
            Simulate out-of-band edit
          </button>
        </Card>

        <Card className={cn("p-5 transition", drifted ? "border-amber-500/50 bg-amber-500/5" : "")}>
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
            <Play className="h-4 w-4 text-amber-300" /> 2 · Scheduled plan detects drift
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-500">
            The GitHub Actions cron runs <span className="font-mono text-zinc-300">plan -detailed-exitcode</span> →
            exit <span className="font-mono text-amber-300">2</span>, and opens a drift issue.
          </p>
          <div className="mt-4">
            {drifted || phase === "remediating" || phase === "insync" ? (
              <Badge tone="amber">Exit code 2 — drift pending</Badge>
            ) : (
              <Badge tone="zinc">Awaiting simulation</Badge>
            )}
          </div>
        </Card>

        <Card
          className={cn(
            "p-5 transition",
            phase === "insync" ? "border-emerald-500/50 bg-emerald-500/5" : "",
          )}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
            <GitPullRequest className="h-4 w-4 text-emerald-300" /> 3 · Generate remediation PR
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-500">
            Auto-created PR reverts the SG ingress to the declared (Vault-injected) CIDR — plan
            returns to exit 0.
          </p>
          <button
            onClick={remediate}
            disabled={!drifted}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {phase === "remediating" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Generate remediation PR
          </button>
        </Card>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>
            {phase === "insync"
              ? "Remediation applied — infrastructure restored"
              : drifted
                ? "Drift found: bastion SG does not match declared state"
                : "Terraform plan output"}
          </SectionTitle>
          {(drifted || phase === "insync") && (
            <button
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-panel2"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset simulation
            </button>
          )}
        </div>
        <Terminal
          lines={visibleLines}
          title={
            phase === "remediating" || phase === "insync"
              ? "remediation — PR #47"
              : "terraform plan -detailed-exitcode · env=dev"
          }
        />
        {drifted && (
          <p className="mt-3 text-sm text-amber-200">
            ⚠️ Port 22 is now reachable from <span className="font-mono">10.99.0.0/8</span> — a
            policy violation. In the real repo this exact diff is posted by{" "}
            <span className="font-mono">.github/workflows/drift-check.yml</span> and blocks merges
            until remediated.
          </p>
        )}
        {phase === "insync" && (
          <p className="mt-3 text-sm text-emerald-200">
            ✅ Remediation PR #47 merged — plan is clean (exit 0). The next scheduled run will
            confirm In-Sync.
          </p>
        )}
      </section>
    </div>
  );
}
