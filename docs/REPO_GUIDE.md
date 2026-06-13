# AetherPBM Repository Guide

This document provides a quick orientation for developers and stakeholders exploring the AetherPBM codebase on GitHub.

## Quick Links

- **Live Demo** (local): Run `.\start.ps1` or `npm run dev`
- **Main README**: [README.md](../README.md)
- **Product Requirements**: [docs/01-PRODUCT_REQUIREMENTS_DOCUMENT.md](01-PRODUCT_REQUIREMENTS_DOCUMENT.md)
- **System Architecture**: [docs/02-SYSTEM_ARCHITECTURE.md](02-SYSTEM_ARCHITECTURE.md)
- **Database Design & ERD**: [docs/04-DATABASE_DESIGN.md](04-DATABASE_DESIGN.md)
- **Security & Compliance**: [docs/06-SECURITY_COMPLIANCE.md](06-SECURITY_COMPLIANCE.md)
- **AI Architecture**: [docs/07-AI_ARCHITECTURE.md](07-AI_ARCHITECTURE.md)
- **DevOps & Deployment**: [docs/08-DEVOPS_DEPLOYMENT.md](08-DEVOPS_DEPLOYMENT.md) + [docs/20-PRODUCTION_DEPLOYMENT_GUIDE.md](20-PRODUCTION_DEPLOYMENT_GUIDE.md)

## Repository Structure

```
AetherPBM/
├── apps/
│   ├── web/                 # React 19 + Vite + MUI Enterprise frontend (all portals)
│   └── api/                 # NestJS-structured backend (Express + decorators + Socket.IO)
├── packages/
│   └── shared/              # Core business logic: Pricing Engine, Claims Adjudication, AI simulation, types
├── docs/                    # 20+ comprehensive enterprise documents (PRD, Arch, Security, etc.)
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
├── start.ps1                # One-command Windows PowerShell launcher
└── README.md                # Executive overview + quick start
```

## Key Highlights

- **Real Business Engines**: The claims adjudication and pricing logic in `packages/shared` is fully functional and used by both UI and API.
- **Live Features**: WebSocket real-time claims stream powered by NestJS gateway.
- **Exports**: Production-style PDF (jsPDF + autotable) and CSV (PapaParse) working on multiple screens.
- **Documentation**: Extremely detailed — suitable for a real commercial SaaS product handoff.
- **Multi-portal**: Executive, Member, Pharmacy, Provider, Employer, Claims, etc. with role switching.

## Getting Started (Windows)

```powershell
git clone https://github.com/Rahul96A/AetherPBM.git
cd AetherPBM
.\start.ps1
```

See the main [README.md](../README.md) for full instructions.

## Tech Stack

See the root README and architecture docs for the complete specified stack (React 19, NestJS-style, PostgreSQL + Prisma, Redis, Socket.IO, etc.).

## Contributing

This is currently a reference/commercial implementation. Pull requests for improvements, additional modules, or production hardening are welcome.

## License

See package.json for current licensing status (UNLICENSED reference implementation).

---

**AetherPBM** — Built as a world-class enterprise Pharmacy Benefit Management platform reference.
