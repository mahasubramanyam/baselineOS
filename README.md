# BaselineOS — Declarative Infrastructure & Compliance Platform

> A version-controlled infrastructure factory that provisions networks, compute, and Kubernetes clusters declaratively with **Terraform**, hardens OS baselines with **Ansible**, continuously enforces catalog compliance with **Puppet**, and detects/remediates configuration drift across dev, staging, and prod.

[![Live Dashboard](https://img.shields.io/badge/Live-Dashboard-emerald)](https://baselineos-dashboard.vercel.app)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC)
![Ansible](https://img.shields.io/badge/Ansible-EE0000)
![Puppet](https://img.shields.io/badge/Puppet-FFAE00)
![Next.js](https://img.shields.io/badge/Next.js-000000)

**Live demo:** https://baselineos-dashboard.vercel.app — BaselineOS Command Center (Next.js, deployed to Vercel production from `web/`).

## Architecture

```mermaid
flowchart LR
  PR[👩‍💻 PR merged] --> PLAN[[terraform plan<br/>-detailed-exitcode]]
  PLAN --> LOCK[State lock<br/>S3 + DynamoDB]
  LOCK --> PROV[Provision<br/>VPC + EKS]
  PROV --> ANS[Ansible Harden<br/>base_hardening · docker · nginx]
  ANS --> PUP[Puppet Enforce<br/>site.pp every 30 min]
  PUP --> DRIFT{{Scheduled drift check<br/>GitHub Actions cron}}
  DRIFT -->|exit 0| OK[🟢 In-Sync]
  DRIFT -->|exit 2| ALERT[🟠 Drift PR<br/>auto-remediation]
  VAULT[(Vault / SSM<br/>never plaintext secrets)] -.-> PROV
  VAULT -.-> ANS
```

**Flow:** PR → Terraform Plan/Lock → Provision → Ansible Harden → Puppet Enforce → Drift Check

## Repository Layout

```
terraform/modules/network/      VPC, subnets, routing, security groups
terraform/modules/eks-or-k8s/   Managed K8s control plane, node pools, least-privilege IAM
terraform/envs/dev|prod/        Parameterized environments + remote S3 backend
ansible/roles/                  base_hardening, docker_runtime, nginx
ansible/site.yml                Inventory-driven playbook (dev/staging/prod groups)
puppet/manifests/site.pp        Continuous baseline drift enforcement profile
.github/workflows/drift-check.yml  Scheduled terraform plan -detailed-exitcode
web/                            Next.js (App Router) + Tailwind dashboard for Vercel
```

## Quickstart

```bash
# Terraform (per environment)
cd terraform/envs/dev && terraform init && terraform plan   # exit 0 = in-sync, 2 = drift
cd ../prod && terraform init && terraform plan

# Ansible (dry-run)
ansible-playbook -i inventory.ini ansible/site.yml --check

# Puppet (noop / convergence test)
puppet apply --noop puppet/manifests/site.pp

# Dashboard
cd web && npm install && npm run dev   # http://localhost:3000
```

## Security principles

- **Zero plaintext secrets** — all credentials injected at runtime from Vault / AWS SSM Parameter Store; `.env`, state files, and keys are git-ignored.
- **Least privilege** — scoped EKS IAM roles, no SSH open to `0.0.0.0/0` in prod.
- **Auditability** — every infra change is a reviewed PR; every drift event produces a remediation PR.

## Deployment

The dashboard in `web/` is deployed to **Vercel** (`vercel.json` at repo root builds `web/`).
Connect this GitHub repo in Vercel, or run `vercel --prod` from `web/`.

## License

MIT
