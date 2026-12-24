import { Lock, ShieldCheck } from "lucide-react";
import { Badge, Card, SectionTitle } from "@/components/ui";
import { ENVIRONMENTS } from "@/lib/data";

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-b border-line last:border-0">
      <td className="py-3 pr-4 text-[13px] font-medium text-zinc-300">{label}</td>
      {values.map((v, i) => (
        <td key={i} className="py-3 pr-4 font-mono text-[12.5px] text-zinc-200">
          {v}
        </td>
      ))}
    </tr>
  );
}

export default function EnvironmentsPage() {
  const [dev, staging, prod] = ENVIRONMENTS;
  void staging;
  return (
    <div className="space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Environment Parity
          </h1>
          <Badge tone="emerald">
            <Lock className="h-3 w-3" /> 0 plaintext secrets
          </Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Same modules, different parameters. Dev, staging, and prod are all instantiated from{" "}
          <code className="font-mono text-zinc-200">terraform/modules/network</code> and{" "}
          <code className="font-mono text-zinc-200">terraform/modules/eks-or-k8s</code> — parity is
          structural, not copy-paste.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {ENVIRONMENTS.map((env) => (
          <Card key={env.id} className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-base font-semibold text-zinc-50">{env.label}</span>
              <Badge tone={env.id === "prod" ? "cyan" : "zinc"}>{env.region}</Badge>
            </div>
            <dl className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-zinc-500">VPC CIDR</dt>
                <dd className="font-mono text-zinc-200">{env.vpcCidr}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Availability zones</dt>
                <dd className="font-mono text-zinc-200">{env.azs}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Kubernetes</dt>
                <dd className="font-mono text-zinc-200">{env.k8sVersion}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">API endpoint</dt>
                <dd className="font-mono text-zinc-200">{env.endpoint}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">SSH bastion</dt>
                <dd className="font-mono text-zinc-200">{env.bastionSsh}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Secrets</dt>
                <dd className="font-mono text-emerald-300">{env.secrets}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
                Node pools
              </p>
              <ul className="mt-2 space-y-1.5">
                {env.nodePools.map((pool) => (
                  <li key={pool.name} className="font-mono text-[12px] text-zinc-300">
                    <span className="text-zinc-100">{pool.name}</span> · {pool.instances} · min{" "}
                    {pool.min} / max {pool.max} / desired {pool.desired} · {pool.disk}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <section>
        <SectionTitle sub="Side-by-side parity — the only intended differences are scale and exposure.">
          Parity matrix
        </SectionTitle>
        <Card className="overflow-x-auto p-5">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="pb-3 pr-4 text-[11px] font-medium uppercase tracking-widest text-zinc-500">Attribute</th>
                <th className="pb-3 pr-4 font-mono text-sm text-zinc-100">dev</th>
                <th className="pb-3 pr-4 font-mono text-sm text-zinc-100">staging</th>
                <th className="pb-3 font-mono text-sm text-zinc-100">prod</th>
              </tr>
            </thead>
            <tbody>
              <Row label="VPC CIDR" values={[dev.vpcCidr, staging.vpcCidr, prod.vpcCidr]} />
              <Row label="Public subnets" values={[dev.publicSubnets.join(" · "), staging.publicSubnets.join(" · "), prod.publicSubnets.join(" · ")]} />
              <Row label="Private subnets" values={[dev.privateSubnets.join(" · "), staging.privateSubnets.join(" · "), prod.privateSubnets.join(" · ")]} />
              <Row label="K8s version" values={[dev.k8sVersion, staging.k8sVersion, prod.k8sVersion]} />
              <Row label="Node pools" values={[dev.nodePools.map(p => p.name).join(", "), staging.nodePools.map(p => p.name).join(", "), prod.nodePools.map(p => p.name).join(", ")]} />
              <Row label="IAM mode" values={[dev.iamMode, staging.iamMode, prod.iamMode]} />
              <Row label="API endpoint" values={[dev.endpoint, staging.endpoint, prod.endpoint]} />
              <Row label="NAT gateway" values={["yes", "yes", "yes"]} />
              <Row label="Secrets" values={[dev.secrets, staging.secrets, prod.secrets]} />
              <Row label="Managed nodes" values={[String(dev.managedNodes), String(staging.managedNodes), String(prod.managedNodes)]} />
            </tbody>
          </table>
        </Card>
      </section>

      <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300" />
        <p className="text-sm leading-relaxed text-zinc-400">
          <span className="font-medium text-zinc-100">Why prod differs:</span> a private-only API
          endpoint, 3 AZs, and larger node groups are the <em>only</em> deliberate divergences —
          everything else (SG rules, IAM least-privilege, NAT, Vault injection) is identical code
          in <code className="font-mono text-zinc-200">terraform/envs/</code>. If staging ever
          drifts from dev, <code className="font-mono text-zinc-200">terraform plan -detailed-exitcode</code>{" "}
          in CI fails the PR.
        </p>
      </Card>
    </div>
  );
}
