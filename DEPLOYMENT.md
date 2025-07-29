# ISP Management System - Production Deployment Guide

## 📋 Overview

This guide provides step-by-step instructions for deploying the ISP Management System to a production VPS server with Ubuntu 22.04 LTS, including SSL certificates, monitoring, and security hardening.

## 🛠️ Prerequisites

### Server Requirements
- **VPS**: Ubuntu 22.04 LTS (minimum 4GB RAM, 2 vCPU, 50GB SSD)
- **Domain**: Registered domain with DNS access
- **Ports**: 80 (HTTP), 443 (HTTPS), 22 (SSH)

### Required Accounts & API Keys
- **M-Pesa Daraja API**: Consumer Key, Consumer Secret, Business Short Code, Passkey
- **Africa's Talking**: Username, API Key for SMS
- **WhatsApp Business API**: Access Token, Phone Number ID (+254790820450), Business Account ID
- **Email SMTP**: SMTP credentials (Gmail, Outlook, SendGrid, etc.)

### Development Setup
- **Git**: Repository access
- **Docker**: For local testing
- **SSH Key**: For server access

## 🚀 Phase 8: Production Deployment Steps

### Step 1: Server Preparation

#### 1.1 Initial Server Setup
```bash
# Connect to your VPS
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Create deployment user
adduser isp-admin
usermod -aG sudo isp-admin

# Set up SSH key authentication
mkdir -p /home/isp-admin/.ssh
cp ~/.ssh/authorized_keys /home/isp-admin/.ssh/
chown -R isp-admin:isp-admin /home/isp-admin/.ssh
chmod 700 /home/isp-admin/.ssh
chmod 600 /home/isp-admin/.ssh/authorized_keys

# Switch to deployment user
su - isp-admin
```

#### 1.2 Run Server Setup Script
```bash
# Download and run the setup script
curl -sSL https://raw.githubusercontent.com/your-repo/ISPapex/main/scripts/setup-server.sh -o setup-server.sh
chmod +x setup-server.sh

# Set environment variables
export DOMAIN="your-domain.com"
export EMAIL="admin@your-domain.com"

# Run setup script
./setup-server.sh
```

### Step 2: Application Deployment

#### 2.1 Clone Repository
```bash
# Navigate to application directory
cd /opt/isp-management

# Clone the repository
git clone https://github.com/your-repo/ISPapex.git .

# Checkout main branch
git checkout main
```

#### 2.2 Configure Environment
```bash
# Copy environment template
cp env.production.template .env.production

# Edit environment configuration
nano .env.production
```

**Required Environment Variables:**
```bash
# Domain Configuration
DOMAIN=your-domain.com
API_BASE_URL=https://api.your-domain.com
FRONTEND_URL=https://your-domain.com

# Database Passwords (Generate strong passwords)
POSTGRES_PASSWORD=your_strong_db_password_32_chars
REDIS_PASSWORD=your_strong_redis_password_32_chars

# Application Security (Generate random strings)
SECRET_KEY=your_64_character_secret_key
JWT_SECRET=your_32_character_jwt_secret

# M-Pesa Configuration
MPESA_CONSUMER_KEY=your_mpesa_consumer_key
MPESA_CONSUMER_SECRET=your_mpesa_consumer_secret
MPESA_BUSINESS_SHORT_CODE=your_business_shortcode
MPESA_PASSKEY=your_mpesa_passkey

# Communication Services
AFRICAS_TALKING_USERNAME=your_africas_talking_username
AFRICAS_TALKING_API_KEY=your_africas_talking_api_key
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=254790820450

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Monitoring
GRAFANA_ADMIN_PASSWORD=your_grafana_password
```

#### 2.3 Update Domain Configuration
```bash
# Update Nginx configuration with your domain
sed -i 's/your-domain.com/yourdomain.com/g' nginx/conf.d/isp-management.conf
```

### Step 3: SSL Certificate Setup

#### 3.1 Generate SSL Certificates
```bash
# Generate DH parameters (takes time)
sudo openssl dhparam -out /opt/ssl-certs/dhparam.pem 2048

# Get Let's Encrypt certificates
sudo certbot certonly --webroot \
  --webroot-path=/var/www/certbot \
  --email admin@your-domain.com \
  --agree-tos --no-eff-email \
  -d your-domain.com \
  -d api.your-domain.com

# Set up automatic renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Step 4: Application Launch

#### 4.1 Start Services
```bash
# Start the application
docker-compose -f docker-compose.prod.yml up -d

# Check service status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

#### 4.2 Database Migration
```bash
# Run database migrations
docker exec isp_backend alembic upgrade head

# Create initial admin user (optional)
docker exec -it isp_backend python -c "
from app.core.security import create_access_token
from app.models import User
from app.core.database import get_db
# Create admin user script here
"
```

### Step 5: Verification & Testing

#### 5.1 Health Checks
```bash
# Run health check script
/usr/local/bin/isp-health-check.sh

# Check individual services
curl -f https://your-domain.com/health
curl -f https://api.your-domain.com/health
```

#### 5.2 Monitoring Setup
```bash
# Access Grafana (setup required)
https://your-domain.com/grafana/
# Login: admin / your_grafana_password

# Access Prometheus
curl http://localhost:9090/-/healthy
```

#### 5.3 Test Integrations
```bash
# Test M-Pesa webhook endpoint
curl -X POST https://api.your-domain.com/api/v1/payments/mpesa/webhook

# Test SMS service
# (Use the admin interface to send test SMS)

# Test WhatsApp service  
# (Use the admin interface to send test WhatsApp message from +254790820450)

# Test email service
# (Use the admin interface to send test email)
```

## 🔧 Configuration Details

### Nginx Configuration
- **Frontend**: Served from `https://your-domain.com`
- **API**: Available at `https://api.your-domain.com`
- **Monitoring**: Grafana at `https://your-domain.com/grafana/`
- **SSL**: Let's Encrypt certificates with automatic renewal
- **Security**: HSTS, CSP, and security headers enabled

### Docker Services
- **postgres**: PostgreSQL 15 database
- **redis**: Redis cache and session store
- **backend**: FastAPI application (4 workers)
- **frontend**: React application with Nginx
- **celery-worker**: Background task processing
- **celery-beat**: Scheduled task management
- **nginx**: Reverse proxy and load balancer
- **prometheus**: Metrics collection
- **grafana**: Monitoring dashboard
- **node-exporter**: System metrics

### Monitoring & Logging
- **Prometheus**: Metrics collection on port 9090
- **Grafana**: Dashboard on port 3000 (proxied via Nginx)
- **Node Exporter**: System metrics on port 9100
- **Log Rotation**: Automatic log cleanup
- **Health Checks**: Automated service monitoring

## 🔒 Security Features

### Production Security
- **Firewall**: UFW configured with restricted access
- **Fail2Ban**: Intrusion prevention system
- **SSL/TLS**: Modern cipher suites and HSTS
- **Non-root**: All services run as non-root users
- **Rate Limiting**: API and authentication rate limits
- **Security Headers**: Comprehensive HTTP security headers

### Access Control
- **JWT Authentication**: Secure API access
- **Role-Based Access**: Admin, Operator, Viewer roles
- **Session Management**: Secure session handling
- **CORS**: Configured for production domain only

## 📁 Backup & Recovery

### Automated Backups
```bash
# Manual backup
/usr/local/bin/isp-backup.sh

# Automatic backups (configured in cron)
# Daily at 2 AM: Full system backup
# Retention: 30 days

# Backup location: /opt/backups/
```

### Disaster Recovery
```bash
# To restore from backup
cd /opt/backups
tar -xzf latest_backup.tar.gz
# Follow restore procedures in backup documentation
```

## 📊 Monitoring & Alerts

### Key Metrics Monitored
- **Application**: Response times, error rates, throughput
- **System**: CPU, Memory, Disk usage, Network
- **Database**: Connection pool, query performance
- **Business**: Payment processing, customer metrics
- **External APIs**: M-Pesa, SMS, WhatsApp status

### Alert Configuration
- **Critical**: Service down, database issues, payment failures
- **Warning**: High resource usage, slow responses
- **Business**: Customer churn, revenue decline

## 🚨 Troubleshooting

### Common Issues

#### SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificates manually
sudo certbot renew --force-renewal

# Check Nginx configuration
sudo nginx -t
```

#### Service Issues
```bash
# Restart services
docker-compose -f docker-compose.prod.yml restart

# View specific service logs
docker logs isp_backend
docker logs isp_frontend
docker logs isp_postgres
```

#### Database Issues
```bash
# Check database connectivity
docker exec isp_postgres pg_isready -U isp_user

# Access database
docker exec -it isp_postgres psql -U isp_user -d isp_management

# Run migrations
docker exec isp_backend alembic upgrade head
```

#### Performance Issues
```bash
# Check system resources
htop
df -h
free -h

# Check Docker stats
docker stats

# Check logs for errors
tail -f /var/log/nginx/error.log
docker logs isp_backend --tail 100
```

## 📈 Performance Optimization

### Production Tuning
- **Database**: Connection pooling, query optimization
- **Redis**: Memory configuration, persistence settings
- **Nginx**: Worker processes, connection limits
- **Application**: Worker scaling, caching strategies

### Scaling Considerations
- **Horizontal Scaling**: Load balancer configuration
- **Database Scaling**: Read replicas, connection pooling
- **File Storage**: CDN integration for static assets
- **Monitoring**: Distributed tracing, log aggregation

## 🔄 Maintenance

### Regular Maintenance Tasks
- **Weekly**: Security updates, log review
- **Monthly**: Backup verification, performance review
- **Quarterly**: Security audit, dependency updates

### Update Procedures
```bash
# Update application
cd /opt/isp-management
git pull origin main
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

## 📞 Support

### Production Support Checklist
- [ ] All services running and healthy
- [ ] SSL certificates valid and auto-renewing
- [ ] Backups running and verified
- [ ] Monitoring alerts configured
- [ ] Security updates applied
- [ ] Performance metrics within acceptable ranges
- [ ] External integrations tested and working
- [ ] Documentation updated

### Emergency Contacts
- **System Administrator**: your-admin@domain.com
- **M-Pesa Support**: Safaricom Business Support
- **SMS Provider**: Africa's Talking Support
- **Domain/DNS**: Your domain registrar
- **VPS Provider**: Your hosting provider

---

## 🎉 Deployment Complete!

Your ISP Management System is now running in production with:

- ✅ **Secure HTTPS** with Let's Encrypt SSL certificates
- ✅ **High Availability** with Docker containerization
- ✅ **Real-time Monitoring** with Prometheus and Grafana  
- ✅ **Automated Backups** with 30-day retention
- ✅ **Security Hardening** with firewall and intrusion prevention
- ✅ **WhatsApp Integration** using your registered number (+254790820450)
- ✅ **M-Pesa Payment Processing** for automated billing
- ✅ **SMS & Email Notifications** for customer communication
- ✅ **CI/CD Pipeline** for automated deployments

**System URLs:**
- **Frontend**: https://your-domain.com
- **API**: https://api.your-domain.com  
- **Monitoring**: https://your-domain.com/grafana/
- **API Documentation**: https://api.your-domain.com/docs

**Next Steps:**
1. Configure your domain DNS to point to the server
2. Test all integrations with real API credentials
3. Create initial admin users and service plans
4. Set up monitoring alerts and notifications
5. Train staff on the new system

Your ISP Management System is now ready to serve customers! 🚀 