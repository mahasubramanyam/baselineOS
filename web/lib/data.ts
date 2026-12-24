// Simulated BaselineOS fleet data — mirrors terraform/envs/* and ansible roles.
// This is a demo dataset for the deployed dashboard; values match the IaC repo.

export interface Environment {
  id: "dev" | "staging" | "prod";
  label: string;
  vpcCidr: string;
  azs: number;
  publicSubnets: string[];
  privateSubnets: string[];
  k8sVersion: string;
  nodePools: { name: string; instances: string; min: number; max: number; desired: number; disk: string }[];
  iamMode: string;
  endpoint: "Public + Private" | "Private only";
  nat: boolean;
  bastionSsh: string;
  secrets: string;
  managedNodes: number;
  compliance: number;
  driftEvents: number;
  region: string;
}

export const ENVIRONMENTS: Environment[] = [
  {
    id: "dev",
    label: "dev",
    vpcCidr: "10.10.0.0/16",
    azs: 2,
    publicSubnets: ["10.10.1.0/24", "10.10.2.0/24"],
    privateSubnets: ["10.10.11.0/24", "10.10.12.0/24"],
    k8sVersion: "1.29",
    nodePools: [{ name: "general", instances: "t3.medium", min: 1, max: 3, desired: 2, disk: "50 GiB" }],
    iamMode: "IRSA + scoped node role",
    endpoint: "Public + Private",
    nat: true,
    bastionSsh: "VPN CIDR only",
    secrets: "Vault-injected · 0 plaintext",
    managedNodes: 2,
    compliance: 98,
    driftEvents: 3,
    region: "us-east-1",
  },
  {
    id: "staging",
    label: "staging",
    vpcCidr: "10.15.0.0/16",
    azs: 2,
    publicSubnets: ["10.15.1.0/24", "10.15.2.0/24"],
    privateSubnets: ["10.15.11.0/24", "10.15.12.0/24"],
    k8sVersion: "1.29",
    nodePools: [{ name: "general", instances: "t3.medium", min: 1, max: 3, desired: 2, disk: "50 GiB" }],
    iamMode: "IRSA + scoped node role",
    endpoint: "Public + Private",
    nat: true,
    bastionSsh: "VPN CIDR only",
    secrets: "Vault-injected · 0 plaintext",
    managedNodes: 2,
    compliance: 97,
    driftEvents: 1,
    region: "us-east-1",
  },
  {
    id: "prod",
    label: "prod",
    vpcCidr: "10.20.0.0/16",
    azs: 3,
    publicSubnets: ["10.20.1.0/24", "10.20.2.0/24", "10.20.3.0/24"],
    privateSubnets: ["10.20.11.0/24", "10.20.12.0/24", "10.20.13.0/24"],
    k8sVersion: "1.30",
    nodePools: [
      { name: "general", instances: "m6i.large", min: 2, max: 6, desired: 3, disk: "100 GiB" },
      { name: "spot", instances: "t3.large · m6i.large", min: 0, max: 4, desired: 1, disk: "100 GiB" },
    ],
    iamMode: "IRSA + scoped node role",
    endpoint: "Private only",
    nat: true,
    bastionSsh: "Bastion SG · no 0.0.0.0/0",
    secrets: "Vault-injected · 0 plaintext",
    managedNodes: 4,
    compliance: 100,
    driftEvents: 7,
    region: "us-east-1",
  },
];

export interface ComplianceCheck {
  id: string;
  category: "Ansible · base_hardening" | "Ansible · docker_runtime" | "Ansible · nginx" | "Puppet · site.pp";
  check: string;
  expected: string;
  status: "pass" | "fail" | "warn";
  lastConverged: string;
  detail: string;
}

export const COMPLIANCE_CHECKS: ComplianceCheck[] = [
  { id: "ssh-root", category: "Ansible · base_hardening", check: "SSH root login disabled", expected: "PermitRootLogin no", status: "pass", lastConverged: "12 min ago", detail: "sshd_config.d/99-baselineos-hardening.conf" },
  { id: "ssh-pass", category: "Ansible · base_hardening", check: "Password auth disabled", expected: "PasswordAuthentication no", status: "pass", lastConverged: "12 min ago", detail: "Key-only auth via deploy user" },
  { id: "ssh-port22", category: "Ansible · base_hardening", check: "Port 22 restricted to bastion/VPN", expected: "SG ingress 22/tcp from VPN CIDR only", status: "warn", lastConverged: "1 h ago", detail: "prod-node-02 inherited a wider rule — Puppet reverts SSH config, SG needs Terraform PR" },
  { id: "sysctl", category: "Ansible · base_hardening", check: "Kernel sysctl baseline", expected: "rp_filter=1 · ip_forward=0 · redirects=0", status: "pass", lastConverged: "28 min ago", detail: "6 values enforced in /etc/sysctl.d/99-baselineos.conf" },
  { id: "ufw", category: "Ansible · base_hardening", check: "UFW default deny inbound", expected: "deny incoming · allow 22, 443", status: "pass", lastConverged: "28 min ago", detail: "Audit log enabled" },
  { id: "auditd", category: "Ansible · base_hardening", check: "auditd + fail2ban running", expected: "active · enabled at boot", status: "pass", lastConverged: "4 min ago", detail: "Services present on all prod nodes" },
  { id: "docker-log", category: "Ansible · docker_runtime", check: "Docker log rotation", expected: "json-file · 10m × 3", status: "pass", lastConverged: "33 min ago", detail: "/etc/docker/daemon.json" },
  { id: "docker-nnp", category: "Ansible · docker_runtime", check: "no-new-privileges set", expected: "true", status: "pass", lastConverged: "33 min ago", detail: "Hardened container defaults" },
  { id: "docker-live", category: "Ansible · docker_runtime", check: "live-restore enabled", expected: "true", status: "pass", lastConverged: "33 min ago", detail: "Containers survive daemon restarts" },
  { id: "nginx-tls", category: "Ansible · nginx", check: "TLS 1.2+ only", expected: "TLSv1.2 TLSv1.3", status: "pass", lastConverged: "51 min ago", detail: "Cert provisioned from Vault, never committed" },
  { id: "nginx-hsts", category: "Ansible · nginx", check: "Security headers (HSTS, nosniff, DENY)", expected: "4 headers present", status: "pass", lastConverged: "51 min ago", detail: "baselineos-vhost.conf.j2" },
  { id: "nginx-redirect", category: "Ansible · nginx", check: "HTTP → HTTPS redirect", expected: "301 on port 80", status: "pass", lastConverged: "51 min ago", detail: "Single canonical vhost" },
  { id: "puppet-ssh", category: "Puppet · site.pp", check: "Puppet re-asserts sshd hardening", expected: "File content identical every 30 min", status: "pass", lastConverged: "9 min ago", detail: "site.pp File[99-baselineos-hardening.conf]" },
  { id: "puppet-sysctl", category: "Puppet · site.pp", check: "Puppet re-asserts sysctl values", expected: "6 live values enforced", status: "pass", lastConverged: "9 min ago", detail: "exec guards skip no-op runs" },
  { id: "puppet-svc", category: "Puppet · site.pp", check: "auditd/fail2ban/docker/nginx running", expected: "ensure=running · enable=true", status: "pass", lastConverged: "9 min ago", detail: "Drift in service state is auto-reverted" },
  { id: "puppet-ufw", category: "Puppet · site.pp", check: "UFW remains active with 443 allowed", expected: "Status: active", status: "fail", lastConverged: "9 min ago", detail: "staging-node-01: UFW was manually disabled in console — next Puppet run will re-enable; flagged for review" },
];

export const TOTALS = {
  managedNodes: ENVIRONMENTS.reduce((s, e) => s + e.managedNodes, 0),
  compliance: Math.round(ENVIRONMENTS.reduce((s, e) => s + e.compliance, 0) / ENVIRONMENTS.length),
  activeEnvs: ENVIRONMENTS.length,
  driftCaught: ENVIRONMENTS.reduce((s, e) => s + e.driftEvents, 0),
};
