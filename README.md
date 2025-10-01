# ISPapex - ISP Management System

A full-stack, production-ready ISP Management System for small Kenyan ISPs.

**Features:** Automated customer management, M-Pesa billing, MikroTik router integration, real-time dashboards, and robust notification/communication modules.

---

## 🚀 Project Structure (Polyrepo)

```
ISPapex/
├── backend/   # FastAPI backend (Python 3.10+)
├── frontend/  # React 18+ frontend (TypeScript, Vite, Tailwind)
├── monitoring/ # Prometheus, Grafana configs
├── nginx/      # Nginx reverse proxy configs
├── scripts/    # Deployment, backup, and server setup scripts
├── operations/ # Runbooks, operational docs
├── training/   # User training materials
├── testing/    # Integration, load, and security tests
├── plan.md     # Implementation plan
├── PRD.md      # Product requirements
├── design_specification.md # Technical design
└── README.md   # (This file)
```

---

## 🌟 Key Features

- **Customer Management**: Registration, service plans, account suspension/reactivation
- **Billing & Payments**: Automated invoicing, M-Pesa integration, payment tracking
- **Network Control**: MikroTik RouterOS API integration for user provisioning and bandwidth management
- **Admin Dashboard**: Real-time analytics, user management, audit logs, system config
- **Customer Portal**: Self-service payments, invoice viewing, usage stats, profile management
- **Notifications**: SMS (Africa's Talking), Email (SMTP), WhatsApp Business API
- **Production-Ready**: Dockerized, CI/CD, SSL, monitoring, backup/recovery, security hardening

---

## 🛠️ Tech Stack

- **Frontend**: React 18+, TypeScript, Vite, Tailwind CSS, Zustand, React Router v6
- **Backend**: FastAPI, Python 3.10+, PostgreSQL, SQLAlchemy, Alembic, Redis, Celery, JWT
- **Infrastructure**: Docker, Docker Compose, Nginx, Prometheus, Grafana, GitHub Actions
- **Integrations**: M-Pesa Daraja API, MikroTik RouterOS API, Africa's Talking SMS, WhatsApp Business API

---

## 📦 Local Development

```bash
# Clone the repo
git clone https://github.com/Mike399-A/ISPapex.git
cd ISPapex

# Backend setup
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# Configure .env and run migrations

# Frontend setup
cd ../frontend
npm install
npm run dev

# For full stack: use docker-compose from project root
cd ..
docker-compose up --build
```

---

## 🚨 Production Deployment

- See `DEPLOYMENT.md` for full instructions.
- Use `docker-compose.prod.yml` for production stack.
- Includes SSL, monitoring, backup, and security best practices.

---

## 📊 Monitoring & Security

- **Monitoring**: Prometheus, Grafana dashboards (`monitoring/`)
- **Security**: JWT auth, RBAC, SSL, audit logging, rate limiting, vulnerability scanning
- **Backup/Recovery**: Automated scripts in `scripts/` and `testing/backup-recovery/`

---

## 📚 Documentation

- **Implementation Plan**: `plan.md`
- **Product Requirements**: `PRD.md`
- **Technical Design**: `design_specification.md`
- **Runbooks**: `operations/`
- **User Training**: `training/`
- **Testing**: `testing/`

---

## 🏆 Status

**All phases complete. System is production-ready.**  
See `frontend/README.md` for detailed feature and phase-by-phase changelog.

---

## 👤 Author

- [MikeAllan-bot](https://github.com/MikeAllan-bot)

---

## 📄 License

MIT (or your preferred license) 
