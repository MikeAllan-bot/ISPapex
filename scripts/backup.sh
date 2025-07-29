#!/bin/bash

# ISP Management System - Comprehensive Backup Script
# This script creates full backups of the application, database, and configurations

set -euo pipefail

# Configuration
BACKUP_BASE_DIR="/opt/backups"
APP_DIR="/opt/isp-management"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Backup directories
FULL_BACKUP_DIR="$BACKUP_BASE_DIR/full_backup_$DATE"
DB_BACKUP_DIR="$FULL_BACKUP_DIR/database"
APP_BACKUP_DIR="$FULL_BACKUP_DIR/application"
CONFIG_BACKUP_DIR="$FULL_BACKUP_DIR/config"
LOGS_BACKUP_DIR="$FULL_BACKUP_DIR/logs"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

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

# Check if running with appropriate permissions
if [[ $EUID -eq 0 ]]; then
   warn "Running as root - ensure proper file permissions"
fi

log "Starting ISP Management System backup..."

# Create backup directories
log "Creating backup directories..."
mkdir -p "$FULL_BACKUP_DIR"
mkdir -p "$DB_BACKUP_DIR"
mkdir -p "$APP_BACKUP_DIR"
mkdir -p "$CONFIG_BACKUP_DIR"
mkdir -p "$LOGS_BACKUP_DIR"

# Function to check if Docker container is running
check_container() {
    local container_name=$1
    if ! docker ps --format "table {{.Names}}" | grep -q "^$container_name$"; then
        warn "Container $container_name is not running"
        return 1
    fi
    return 0
}

# Backup PostgreSQL Database
log "Backing up PostgreSQL database..."
if check_container "isp_postgres"; then
    # Get database connection info
    DB_NAME=$(docker exec isp_postgres env | grep POSTGRES_DB | cut -d'=' -f2)
    DB_USER=$(docker exec isp_postgres env | grep POSTGRES_USER | cut -d'=' -f2)
    
    # Create database dump
    docker exec isp_postgres pg_dump -U "$DB_USER" -d "$DB_NAME" --verbose --no-owner --no-privileges > "$DB_BACKUP_DIR/database.sql"
    
    # Compress the dump
    gzip "$DB_BACKUP_DIR/database.sql"
    
    # Create a custom format dump for faster restoration
    docker exec isp_postgres pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$DB_BACKUP_DIR/database.dump"
    
    # Export database schema only
    docker exec isp_postgres pg_dump -U "$DB_USER" -d "$DB_NAME" --schema-only > "$DB_BACKUP_DIR/schema.sql"
    
    log "Database backup completed"
else
    error "PostgreSQL container is not running"
fi

# Backup Redis Data
log "Backing up Redis data..."
if check_container "isp_redis"; then
    # Force Redis to save current data
    docker exec isp_redis redis-cli BGSAVE
    
    # Wait for background save to complete
    while [ "$(docker exec isp_redis redis-cli LASTSAVE)" = "$(docker exec isp_redis redis-cli LASTSAVE)" ]; do
        sleep 1
    done
    
    # Copy Redis dump file
    docker cp isp_redis:/data/dump.rdb "$DB_BACKUP_DIR/"
    
    # Export Redis configuration
    docker exec isp_redis cat /usr/local/etc/redis/redis.conf > "$DB_BACKUP_DIR/redis.conf" 2>/dev/null || echo "# Redis config not accessible" > "$DB_BACKUP_DIR/redis.conf"
    
    log "Redis backup completed"
else
    warn "Redis container is not running - skipping Redis backup"
fi

# Backup Application Files
log "Backing up application files..."
if [ -d "$APP_DIR" ]; then
    cd "$APP_DIR"
    
    # Create application backup excluding unnecessary files
    tar -czf "$APP_BACKUP_DIR/application.tar.gz" \
        --exclude='*/node_modules/*' \
        --exclude='*/venv/*' \
        --exclude='*/__pycache__/*' \
        --exclude='*/logs/*' \
        --exclude='*/.git/*' \
        --exclude='*/dist/*' \
        --exclude='*/build/*' \
        --exclude='*/.env.local' \
        --exclude='*/coverage/*' \
        --exclude='*/.nyc_output/*' \
        --exclude='*/tmp/*' \
        --exclude='*/temp/*' \
        .
    
    # Backup Docker volumes if they exist
    if docker volume ls | grep -q isp_; then
        log "Backing up Docker volumes..."
        for volume in $(docker volume ls --format "{{.Name}}" | grep ^isp_); do
            docker run --rm -v "$volume":/data -v "$APP_BACKUP_DIR":/backup alpine tar czf "/backup/$volume.tar.gz" -C /data .
        done
    fi
    
    log "Application files backup completed"
else
    warn "Application directory $APP_DIR not found"
fi

# Backup Configuration Files
log "Backing up configuration files..."

# Backup Nginx configuration
if [ -d "/etc/nginx" ]; then
    cp -r /etc/nginx "$CONFIG_BACKUP_DIR/"
fi

# Backup SSL certificates
if [ -d "/etc/letsencrypt" ]; then
    cp -r /etc/letsencrypt "$CONFIG_BACKUP_DIR/"
fi

# Backup custom SSL certificates
if [ -d "/opt/ssl-certs" ]; then
    cp -r /opt/ssl-certs "$CONFIG_BACKUP_DIR/"
fi

# Backup environment files
if [ -f "$APP_DIR/.env.production" ]; then
    cp "$APP_DIR/.env.production" "$CONFIG_BACKUP_DIR/"
fi

# Backup Docker Compose files
find "$APP_DIR" -name "docker-compose*.yml" -exec cp {} "$CONFIG_BACKUP_DIR/" \;

# Backup monitoring configuration
if [ -d "$APP_DIR/monitoring" ]; then
    cp -r "$APP_DIR/monitoring" "$CONFIG_BACKUP_DIR/"
fi

# Backup system configuration
cp /etc/crontab "$CONFIG_BACKUP_DIR/system_crontab" 2>/dev/null || true
crontab -l > "$CONFIG_BACKUP_DIR/user_crontab" 2>/dev/null || echo "No user crontab" > "$CONFIG_BACKUP_DIR/user_crontab"

log "Configuration backup completed"

# Backup Logs
log "Backing up logs..."

# Application logs
if [ -d "/var/log/isp-management" ]; then
    cp -r /var/log/isp-management "$LOGS_BACKUP_DIR/"
fi

# Nginx logs (last 7 days)
if [ -d "/var/log/nginx" ]; then
    mkdir -p "$LOGS_BACKUP_DIR/nginx"
    find /var/log/nginx -name "*.log*" -mtime -7 -exec cp {} "$LOGS_BACKUP_DIR/nginx/" \;
fi

# System logs (last 3 days)
mkdir -p "$LOGS_BACKUP_DIR/system"
find /var/log -name "syslog*" -mtime -3 -exec cp {} "$LOGS_BACKUP_DIR/system/" \; 2>/dev/null || true
find /var/log -name "auth.log*" -mtime -3 -exec cp {} "$LOGS_BACKUP_DIR/system/" \; 2>/dev/null || true

log "Logs backup completed"

# Create backup metadata
log "Creating backup metadata..."
cat > "$FULL_BACKUP_DIR/backup_info.txt" << EOF
ISP Management System Backup
============================
Backup Date: $(date)
Backup Type: Full System Backup
Server: $(hostname)
Backup Size: $(du -sh "$FULL_BACKUP_DIR" | cut -f1)

Components Backed Up:
- PostgreSQL Database: $(test -f "$DB_BACKUP_DIR/database.sql.gz" && echo "✓" || echo "✗")
- Redis Data: $(test -f "$DB_BACKUP_DIR/dump.rdb" && echo "✓" || echo "✗")
- Application Files: $(test -f "$APP_BACKUP_DIR/application.tar.gz" && echo "✓" || echo "✗")
- Configuration Files: $(test -d "$CONFIG_BACKUP_DIR" && echo "✓" || echo "✗")
- System Logs: $(test -d "$LOGS_BACKUP_DIR" && echo "✓" || echo "✗")

Docker Containers Status:
$(docker ps --format "table {{.Names}}\t{{.Status}}")

System Information:
- OS: $(lsb_release -d | cut -f2)
- Kernel: $(uname -r)
- Uptime: $(uptime)
- Disk Usage: $(df -h / | tail -1)
- Memory Usage: $(free -h | grep Mem)

Backup Verification:
- Database dump integrity: $(test -f "$DB_BACKUP_DIR/database.sql.gz" && gzip -t "$DB_BACKUP_DIR/database.sql.gz" && echo "✓ Valid" || echo "✗ Invalid")
- Application archive integrity: $(test -f "$APP_BACKUP_DIR/application.tar.gz" && tar -tzf "$APP_BACKUP_DIR/application.tar.gz" >/dev/null 2>&1 && echo "✓ Valid" || echo "✗ Invalid")

Notes:
- This backup can be used for full system recovery
- Database can be restored using the .sql.gz or .dump file
- Application files can be extracted from application.tar.gz
- SSL certificates are included in the configuration backup
- To restore, run the restore script with this backup directory
EOF

# Create backup checksum
log "Creating backup checksums..."
cd "$FULL_BACKUP_DIR"
find . -type f -exec sha256sum {} \; > backup_checksums.sha256

# Compress the entire backup
log "Compressing backup..."
cd "$BACKUP_BASE_DIR"
tar -czf "full_backup_$DATE.tar.gz" "full_backup_$DATE/"

# Calculate final backup size
BACKUP_SIZE=$(du -sh "full_backup_$DATE.tar.gz" | cut -f1)

# Clean up uncompressed backup
rm -rf "$FULL_BACKUP_DIR"

log "Backup compression completed - Size: $BACKUP_SIZE"

# Cleanup old backups
log "Cleaning up old backups (keeping last $RETENTION_DAYS days)..."
find "$BACKUP_BASE_DIR" -name "full_backup_*.tar.gz" -mtime +$RETENTION_DAYS -delete

# Verify backup integrity
log "Verifying backup integrity..."
if tar -tzf "$BACKUP_BASE_DIR/full_backup_$DATE.tar.gz" >/dev/null 2>&1; then
    log "✓ Backup integrity verified"
else
    error "✗ Backup integrity check failed"
fi

# Send backup notification (if configured)
if [ -n "${BACKUP_WEBHOOK_URL:-}" ]; then
    curl -X POST "$BACKUP_WEBHOOK_URL" \
        -H 'Content-type: application/json' \
        --data "{\"text\":\"✅ ISP Management System backup completed successfully\\nSize: $BACKUP_SIZE\\nDate: $(date)\"}" \
        >/dev/null 2>&1 || warn "Failed to send backup notification"
fi

# Log backup summary
log "Backup Summary:"
log "- Backup file: $BACKUP_BASE_DIR/full_backup_$DATE.tar.gz"
log "- Backup size: $BACKUP_SIZE"
log "- Components: Database, Redis, Application, Config, Logs"
log "- Next cleanup: $(date -d "+$RETENTION_DAYS days")"

# Create symlink to latest backup
ln -sf "full_backup_$DATE.tar.gz" "$BACKUP_BASE_DIR/latest_backup.tar.gz"

log "ISP Management System backup completed successfully!"

exit 0 