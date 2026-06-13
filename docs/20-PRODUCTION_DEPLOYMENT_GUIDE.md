# Production Deployment Guide — AetherPBM

## 1. Prerequisites
- AWS account with EKS, RDS Aurora, ElastiCache, MSK (Kafka), S3, Secrets Manager
- Terraform >= 1.8
- kubectl + helm
- GitHub OIDC for CI

## 2. Bootstrap
```bash
cd infrastructure/terraform
terraform init
terraform apply -var="environment=prod"
```

## 3. Deploy Backend
ArgoCD will pick up the `apps/api` image built via GitHub Actions.

## 4. Seed & Verify
`npm run db:seed` against the production reader endpoint (or run the seed job).

## 5. Scale
HorizontalPodAutoscaler targets CPU 55% + custom metric `claims_per_second > 800`.

## 6. Cutover & Monitoring
- Enable canary with Flagger or Argo Rollouts
- Watch SLO dashboards in Grafana
- Confirm 99.99% availability via synthetic checks

Full runbooks are in `infrastructure/runbooks/`.

This platform is ready for Fortune 50 health plan and national PBM workloads.
