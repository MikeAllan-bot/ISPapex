#!/bin/bash

# ISP Management System - Production Server Setup Script
# Ubuntu 22.04 LTS Setup for Production Deployment

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}"
    exit 1
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   error "This script should not be run as root for security reasons"
fi

# Variables
DOMAIN=${DOMAIN:-"your-domain.com"}
EMAIL=${EMAIL:-"admin@your-domain.com"}
USERNAME=${USERNAME:-"isp-admin"}
APP_DIR="/opt/isp-management"
BACKUP_DIR="/opt/backups"
LOG_DIR="/var/log/isp-management"

log "Starting ISP Management System server setup..."

# Update system packages
log "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install essential packages
log "Installing essential packages..."
sudo apt install -y \
    curl \
    wget \
    git \
    unzip \
    htop \
    vim \
    ufw \
    fail2ban \
    logrotate \
    certbot \
    python3-certbot-nginx \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release

# Install Docker
log "Installing Docker..."
if ! command -v docker &> /dev/null; then
    # Add Docker's official GPG key
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    
    # Add Docker repository
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    
    # Install Docker
    sudo apt update
    sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    
    # Add user to docker group
    sudo usermod -aG docker $USER
    
    # Enable and start Docker
    sudo systemctl enable docker
    sudo systemctl start docker
    
    log "Docker installed successfully"
else
    log "Docker is already installed"
fi

# Install Docker Compose
log "Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    log "Docker Compose installed successfully"
else
    log "Docker Compose is already installed"
fi

# Configure firewall
log "Configuring UFW firewall..."
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH
sudo ufw allow ssh

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow specific ports for monitoring (only from localhost)
sudo ufw allow from 127.0.0.1 to any port 3000  # Grafana
sudo ufw allow from 127.0.0.1 to any port 9090  # Prometheus

# Enable firewall
sudo ufw --force enable

log "Firewall configured successfully"

# Configure Fail2Ban
log "Configuring Fail2Ban..."
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Create custom Fail2Ban configuration
sudo tee /etc/fail2ban/jail.d/isp-management.conf > /dev/null <<EOF
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/error.log

[nginx-req-limit]
enabled = true
filter = nginx-req-limit
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10

[nginx-badbots]
enabled = true
filter = nginx-badbots
port = http,https
logpath = /var/log/nginx/access.log
bantime = 86400
maxretry = 1
EOF

sudo systemctl enable fail2ban
sudo systemctl restart fail2ban

log "Fail2Ban configured successfully"

# Create application directories
log "Creating application directories..."
sudo mkdir -p $APP_DIR
sudo mkdir -p $BACKUP_DIR
sudo mkdir -p $LOG_DIR
sudo mkdir -p /opt/ssl-certs

# Set proper permissions
sudo chown -R $USER:docker $APP_DIR
sudo chown -R $USER:$USER $BACKUP_DIR
sudo chown -R syslog:adm $LOG_DIR

# Create SSL directory and generate DH parameters
log "Generating SSL DH parameters (this may take a while)..."
sudo mkdir -p /opt/ssl-certs
if [ ! -f /opt/ssl-certs/dhparam.pem ]; then
    sudo openssl dhparam -out /opt/ssl-certs/dhparam.pem 2048
    log "DH parameters generated successfully"
fi

# Configure log rotation
log "Configuring log rotation..."
sudo tee /etc/logrotate.d/isp-management > /dev/null <<EOF
$LOG_DIR/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 0644 syslog adm
    postrotate
        docker kill --signal="USR1" isp_nginx 2>/dev/null || true
        docker kill --signal="USR1" isp_backend 2>/dev/null || true
    endscript
}

/var/log/nginx/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 0644 www-data adm
    sharedscripts
    postrotate
        docker kill --signal="USR1" isp_nginx 2>/dev/null || true
    endscript
}
EOF

# Install Node.js (for frontend builds)
log "Installing Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    log "Node.js installed successfully"
else
    log "Node.js is already installed"
fi

# Install Python (for backend)
log "Installing Python 3.11..."
sudo apt install -y python3.11 python3.11-venv python3.11-dev python3-pip

# Configure system limits
log "Configuring system limits..."
sudo tee -a /etc/security/limits.conf > /dev/null <<EOF
# ISP Management System limits
* soft nofile 65536
* hard nofile 65536
* soft nproc 32768
* hard nproc 32768
EOF

# Configure sysctl for better performance
log "Configuring kernel parameters..."
sudo tee /etc/sysctl.d/99-isp-management.conf > /dev/null <<EOF
# Network performance tuning
net.core.rmem_max = 134217728
net.core.wmem_max = 134217728
net.ipv4.tcp_rmem = 4096 87380 134217728
net.ipv4.tcp_wmem = 4096 65536 134217728
net.ipv4.tcp_window_scaling = 1
net.ipv4.tcp_timestamps = 1
net.ipv4.tcp_sack = 1
net.ipv4.tcp_no_metrics_save = 1
net.core.netdev_max_backlog = 5000

# Security settings
net.ipv4.conf.default.rp_filter = 1
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.all.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0
net.ipv4.conf.all.log_martians = 1

# File system limits
fs.file-max = 2097152
fs.inotify.max_user_watches = 524288
EOF

sudo sysctl -p /etc/sysctl.d/99-isp-management.conf

# Create monitoring user
log "Creating monitoring user..."
if ! id -u monitoring &>/dev/null; then
    sudo useradd -r -s /bin/false monitoring
    log "Monitoring user created"
fi

# Install monitoring tools
log "Installing monitoring tools..."
# Install Node Exporter
if [ ! -f /usr/local/bin/node_exporter ]; then
    cd /tmp
    wget https://github.com/prometheus/node_exporter/releases/latest/download/node_exporter-1.6.1.linux-amd64.tar.gz
    tar xvfz node_exporter-1.6.1.linux-amd64.tar.gz
    sudo cp node_exporter-1.6.1.linux-amd64/node_exporter /usr/local/bin/
    sudo chown monitoring:monitoring /usr/local/bin/node_exporter
    
    # Create systemd service
    sudo tee /etc/systemd/system/node_exporter.service > /dev/null <<EOF
[Unit]
Description=Node Exporter
Wants=network-online.target
After=network-online.target

[Service]
User=monitoring
Group=monitoring
Type=simple
ExecStart=/usr/local/bin/node_exporter --web.listen-address=127.0.0.1:9100

[Install]
WantedBy=multi-user.target
EOF
    
    sudo systemctl daemon-reload
    sudo systemctl enable node_exporter
    sudo systemctl start node_exporter
    
    log "Node Exporter installed and started"
fi

# Create backup script
log "Creating backup script..."
sudo tee /usr/local/bin/isp-backup.sh > /dev/null <<EOF
#!/bin/bash

# ISP Management System Backup Script

set -euo pipefail

BACKUP_DIR="$BACKUP_DIR"
DATE=\$(date +%Y%m%d_%H%M%S)
APP_BACKUP_DIR="\$BACKUP_DIR/app_\$DATE"
DB_BACKUP_DIR="\$BACKUP_DIR/db_\$DATE"

# Create backup directories
mkdir -p \$APP_BACKUP_DIR
mkdir -p \$DB_BACKUP_DIR

# Backup application files
cd $APP_DIR
tar -czf \$APP_BACKUP_DIR/app_files.tar.gz \
    --exclude='*/node_modules/*' \
    --exclude='*/logs/*' \
    --exclude='*/.git/*' \
    .

# Backup database
docker exec isp_postgres pg_dump -U isp_user isp_management | gzip > \$DB_BACKUP_DIR/database.sql.gz

# Backup Redis data
docker exec isp_redis redis-cli BGSAVE
sleep 10
docker cp isp_redis:/data/dump.rdb \$DB_BACKUP_DIR/

# Remove backups older than 30 days
find $BACKUP_DIR -type d -name "app_*" -mtime +30 -exec rm -rf {} +
find $BACKUP_DIR -type d -name "db_*" -mtime +30 -exec rm -rf {} +

echo "Backup completed: \$DATE"
EOF

sudo chmod +x /usr/local/bin/isp-backup.sh

# Create health check script
log "Creating health check script..."
sudo tee /usr/local/bin/isp-health-check.sh > /dev/null <<EOF
#!/bin/bash

# ISP Management System Health Check Script

set -euo pipefail

DOMAIN="$DOMAIN"

# Check if containers are running
echo "Checking container health..."
docker-compose -f $APP_DIR/docker-compose.prod.yml ps

# Check application endpoints
echo "Checking application health..."
curl -f -s https://\$DOMAIN/health || { echo "Frontend health check failed"; exit 1; }
curl -f -s https://api.\$DOMAIN/health || { echo "Backend health check failed"; exit 1; }

# Check database connectivity
echo "Checking database..."
docker exec isp_postgres pg_isready -U isp_user || { echo "Database check failed"; exit 1; }

# Check Redis
echo "Checking Redis..."
docker exec isp_redis redis-cli ping || { echo "Redis check failed"; exit 1; }

echo "All health checks passed!"
EOF

sudo chmod +x /usr/local/bin/isp-health-check.sh

# Create cron jobs
log "Setting up cron jobs..."
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/isp-backup.sh >> /var/log/isp-backup.log 2>&1") | crontab -
(crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/isp-health-check.sh >> /var/log/isp-health.log 2>&1") | crontab -

# Configure automatic security updates
log "Configuring automatic security updates..."
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Create environment file template
log "Creating environment file template..."
tee $APP_DIR/.env.production.template > /dev/null <<EOF
# Database Configuration
POSTGRES_DB=isp_management
POSTGRES_USER=isp_user
POSTGRES_PASSWORD=CHANGE_ME_STRONG_PASSWORD

# Redis Configuration
REDIS_PASSWORD=CHANGE_ME_REDIS_PASSWORD

# Application Security
SECRET_KEY=CHANGE_ME_SECRET_KEY_64_CHARS_LONG
JWT_SECRET=CHANGE_ME_JWT_SECRET_32_CHARS_LONG

# Domain Configuration
DOMAIN=$DOMAIN
API_BASE_URL=https://api.$DOMAIN
FRONTEND_URL=https://$DOMAIN
SSL_EMAIL=$EMAIL

# M-Pesa Configuration
MPESA_CONSUMER_KEY=your_mpesa_consumer_key
MPESA_CONSUMER_SECRET=your_mpesa_consumer_secret
MPESA_BUSINESS_SHORT_CODE=your_business_short_code
MPESA_PASSKEY=your_mpesa_passkey
MPESA_CALLBACK_URL=https://api.$DOMAIN/api/v1/payments/mpesa/webhook
MPESA_ENVIRONMENT=production

# Communication Services
AFRICAS_TALKING_USERNAME=your_africas_talking_username
AFRICAS_TALKING_API_KEY=your_africas_talking_api_key
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=254790820450
WHATSAPP_BUSINESS_ACCOUNT_ID=your_whatsapp_business_account_id

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_USE_TLS=true

# Monitoring
GRAFANA_ADMIN_PASSWORD=CHANGE_ME_GRAFANA_PASSWORD
SENTRY_DSN=your_sentry_dsn_if_using
EOF

log "Server setup completed successfully!"
log "Next steps:"
log "1. Copy your application code to $APP_DIR"
log "2. Update the environment configuration in $APP_DIR/.env.production"
log "3. Run SSL certificate setup: sudo certbot --nginx -d $DOMAIN -d api.$DOMAIN"
log "4. Start the application: cd $APP_DIR && docker-compose -f docker-compose.prod.yml up -d"
log "5. Run health check: /usr/local/bin/isp-health-check.sh"

warn "Remember to:"
warn "- Change all default passwords in .env.production"
warn "- Set up SSL certificates"
warn "- Configure your domain DNS to point to this server"
warn "- Set up monitoring alerts"
warn "- Test backup and restore procedures"

log "Server setup script completed!" 