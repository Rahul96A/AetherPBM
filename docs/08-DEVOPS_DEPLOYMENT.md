# DevOps, Deployment & Production Operations

## Local Development
`npm run dev` (web + api) + `npm run docker:up`

## Production Stack
- Kubernetes (EKS) with Helm
- Terraform for all cloud resources (multi-region)
- GitHub Actions for CI + ArgoCD for GitOps
- Full monitoring with Prometheus + Grafana + OpenTelemetry

See `infrastructure/` for concrete manifests and Terraform.

## Disaster Recovery
- RPO 5 min, RTO 15 min via active/active regions + cross-region replication.
- Automated failover playbooks included.
