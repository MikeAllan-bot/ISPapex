# ISP Management System - Technical Design Specification

## 1. Architecture Overview

### 1.1 System Architecture
The ISP Management System follows a microservices-inspired modular architecture with clear separation between backend and frontend components.

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React.js)                      │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │  Admin Dashboard │ │  Customer Portal │ │  Mobile App     │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
└─────────────────────────────────────────────────────────────┘
                              │
                          HTTPS/REST API
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Backend (FastAPI)                        │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │   Auth Service   │ │ Customer Service │ │ Billing Service │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │ Network Service  │ │ Payment Service  │ │ Notification    │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
└─────────────────────────────────────────────────────────────┘
                              │
                        Database Layer
                              │
┌─────────────────────────────────────────────────────────────┐
│                PostgreSQL Database                          │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │    Customers     │ │   Service Plans  │ │   Payments      │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │    Networks      │ │      Logs       │ │   Sessions      │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
└─────────────────────────────────────────────────────────────┘
                              │
                    External Integrations
                              │
┌─────────────────────────────────────────────────────────────┐
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────── │
│  │   M-Pesa API    │ │  MikroTik API   │ │   SMS/WhatsApp  │
│  └─────────────────┘ └─────────────────┘ └──────────────── │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

#### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Database**: PostgreSQL 14+
- **ORM**: SQLAlchemy with Alembic migrations
- **Authentication**: JWT tokens with PyJWT
- **API Documentation**: OpenAPI/Swagger (auto-generated)
- **Validation**: Pydantic models
- **Background Tasks**: Celery with Redis
- **Caching**: Redis
- **Testing**: pytest, pytest-asyncio

#### Frontend
- **Framework**: React.js 18+
- **UI Library**: Tailwind CSS
- **State Management**: Zustand or Redux Toolkit
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Forms**: React Hook Form with Zod validation
- **Charts**: Chart.js or Recharts
- **Build Tool**: Vite
- **Testing**: Jest, React Testing Library

#### Infrastructure
- **Deployment**: Docker containers
- **Web Server**: Nginx (reverse proxy)
- **Application Server**: Uvicorn (ASGI)
- **Process Manager**: Supervisor
- **Monitoring**: Prometheus + Grafana
- **Logging**: Structured logging with JSON format
- **SSL/TLS**: Let's Encrypt certificates

## 2. Database Design

### 2.1 Entity Relationship Diagram

```sql
-- Core Tables
Users (Admin accounts)
├── id (UUID, PK)
├── username (VARCHAR, UNIQUE)
├── email (VARCHAR, UNIQUE)
├── password_hash (VARCHAR)
├── role (ENUM: admin, operator, viewer)
├── is_active (BOOLEAN)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Customers
├── id (UUID, PK)
├── customer_code (VARCHAR, UNIQUE)
├── first_name (VARCHAR)
├── last_name (VARCHAR)
├── email (VARCHAR)
├── phone (VARCHAR)
├── address (TEXT)
├── id_number (VARCHAR)
├── is_active (BOOLEAN)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

ServicePlans
├── id (UUID, PK)
├── name (VARCHAR)
├── description (TEXT)
├── download_speed (INTEGER) -- in Mbps
├── upload_speed (INTEGER) -- in Mbps
├── data_limit (BIGINT) -- in GB, NULL for unlimited
├── price (DECIMAL(10,2))
├── billing_cycle (ENUM: daily, weekly, monthly)
├── is_active (BOOLEAN)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

CustomerServices
├── id (UUID, PK)
├── customer_id (UUID, FK -> Customers.id)
├── service_plan_id (UUID, FK -> ServicePlans.id)
├── start_date (DATE)
├── end_date (DATE)
├── ipv4_address (INET)
├── ipv6_address (INET)
├── router_id (UUID, FK -> Routers.id)
├── username (VARCHAR) -- for router auth
├── password (VARCHAR) -- for router auth
├── status (ENUM: active, suspended, expired, cancelled)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

-- Payment Tables
Payments
├── id (UUID, PK)
├── customer_id (UUID, FK -> Customers.id)
├── service_id (UUID, FK -> CustomerServices.id)
├── amount (DECIMAL(10,2))
├── currency (VARCHAR(3))
├── payment_method (ENUM: mpesa, cash, bank)
├── transaction_id (VARCHAR) -- M-Pesa transaction ID
├── phone_number (VARCHAR) -- paying phone number
├── status (ENUM: pending, completed, failed, cancelled)
├── paid_at (TIMESTAMP)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Invoices
├── id (UUID, PK)
├── invoice_number (VARCHAR, UNIQUE)
├── customer_id (UUID, FK -> Customers.id)
├── service_id (UUID, FK -> CustomerServices.id)
├── amount (DECIMAL(10,2))
├── due_date (DATE)
├── status (ENUM: pending, paid, overdue, cancelled)
├── payment_id (UUID, FK -> Payments.id) -- nullable
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

-- Network Tables
Routers
├── id (UUID, PK)
├── name (VARCHAR)
├── ip_address (INET)
├── api_port (INTEGER)
├── username (VARCHAR)
├── password (VARCHAR) -- encrypted
├── location (VARCHAR)
├── is_active (BOOLEAN)
├── last_heartbeat (TIMESTAMP)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

IPAddresses
├── id (UUID, PK)
├── ip_address (INET)
├── ip_version (INTEGER) -- 4 or 6
├── network_id (UUID, FK -> Networks.id)
├── customer_service_id (UUID, FK -> CustomerServices.id) -- nullable
├── status (ENUM: available, assigned, reserved)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

Networks
├── id (UUID, PK)
├── name (VARCHAR)
├── network_address (CIDR)
├── gateway (INET)
├── dns_primary (INET)
├── dns_secondary (INET)
├── vlan_id (INTEGER) -- nullable
├── router_id (UUID, FK -> Routers.id)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

-- Audit and Logging
ActivityLogs
├── id (UUID, PK)
├── user_id (UUID, FK -> Users.id) -- nullable for system actions
├── action (VARCHAR) -- e.g., 'customer_created', 'payment_received'
├── entity_type (VARCHAR) -- e.g., 'customer', 'payment'
├── entity_id (UUID)
├── old_values (JSONB) -- nullable
├── new_values (JSONB) -- nullable
├── ip_address (INET)
├── user_agent (TEXT)
├── created_at (TIMESTAMP)

-- Configuration
Settings
├── id (UUID, PK)
├── key (VARCHAR, UNIQUE)
├── value (TEXT)
├── description (TEXT)
├── is_encrypted (BOOLEAN)
├── updated_by (UUID, FK -> Users.id)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

### 2.2 Database Indexes

```sql
-- Performance indexes
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_active ON customers(is_active);
CREATE INDEX idx_customer_services_customer ON customer_services(customer_id);
CREATE INDEX idx_customer_services_status ON customer_services(status);
CREATE INDEX idx_payments_customer ON payments(customer_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created ON payments(created_at);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);
CREATE INDEX idx_ip_addresses_status ON ip_addresses(status);
```

## 3. API Design

### 3.1 RESTful API Endpoints

#### Authentication Endpoints
```
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
GET    /api/v1/auth/me
```

#### Customer Management
```
GET    /api/v1/customers
POST   /api/v1/customers
GET    /api/v1/customers/{customer_id}
PUT    /api/v1/customers/{customer_id}
DELETE /api/v1/customers/{customer_id}
POST   /api/v1/customers/{customer_id}/suspend
POST   /api/v1/customers/{customer_id}/activate
GET    /api/v1/customers/{customer_id}/services
GET    /api/v1/customers/{customer_id}/payments
```

#### Service Plan Management
```
GET    /api/v1/service-plans
POST   /api/v1/service-plans
GET    /api/v1/service-plans/{plan_id}
PUT    /api/v1/service-plans/{plan_id}
DELETE /api/v1/service-plans/{plan_id}
```

#### Payment Management
```
GET    /api/v1/payments
POST   /api/v1/payments
GET    /api/v1/payments/{payment_id}
POST   /api/v1/payments/mpesa/stk-push
POST   /api/v1/payments/mpesa/webhook
GET    /api/v1/payments/mpesa/status/{transaction_id}
```

#### Network Management
```
GET    /api/v1/routers
POST   /api/v1/routers
GET    /api/v1/routers/{router_id}
PUT    /api/v1/routers/{router_id}
DELETE /api/v1/routers/{router_id}
POST   /api/v1/routers/{router_id}/sync-users
GET    /api/v1/networks
POST   /api/v1/networks
GET    /api/v1/ip-addresses
POST   /api/v1/ip-addresses/assign
```

### 3.2 API Response Format

#### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field_name": ["Field is required"]
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Paginated Response
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

## 4. Security Design

### 4.1 Authentication & Authorization

#### JWT Token Structure
```json
{
  "sub": "user_id",
  "username": "admin",
  "role": "admin",
  "exp": 1642248000,
  "iat": 1642161600,
  "jti": "unique_token_id"
}
```

#### Role-Based Access Control (RBAC)
```python
# Permission system
PERMISSIONS = {
    "admin": [
        "customers:read", "customers:write", "customers:delete",
        "service_plans:read", "service_plans:write", "service_plans:delete",
        "payments:read", "payments:write",
        "routers:read", "routers:write", "routers:delete",
        "users:read", "users:write", "users:delete",
        "reports:read"
    ],
    "operator": [
        "customers:read", "customers:write",
        "service_plans:read",
        "payments:read", "payments:write",
        "routers:read",
        "reports:read"
    ],
    "viewer": [
        "customers:read",
        "service_plans:read",
        "payments:read",
        "reports:read"
    ]
}
```

### 4.2 Data Security

#### Encryption
- **At Rest**: Database encryption for sensitive fields
- **In Transit**: TLS 1.3 for all communications
- **Passwords**: bcrypt hashing with salt rounds = 12
- **API Keys**: AES-256 encryption for stored credentials

#### Input Validation
```python
# Pydantic models for validation
class CustomerCreateSchema(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    email: EmailStr
    phone: str = Field(..., regex="^\\+254[0-9]{9}$")
    address: Optional[str] = Field(None, max_length=500)
    id_number: str = Field(..., min_length=5, max_length=20)
```

## 5. Integration Design

### 5.1 M-Pesa Daraja API Integration

#### STK Push Flow
```python
async def initiate_stk_push(
    phone_number: str, 
    amount: Decimal, 
    account_reference: str
) -> STKPushResponse:
    """
    Initiate M-Pesa STK Push payment
    """
    # 1. Get access token
    access_token = await get_mpesa_access_token()
    
    # 2. Generate password and timestamp
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(
        f"{BUSINESS_SHORT_CODE}{PASSKEY}{timestamp}".encode()
    ).decode()
    
    # 3. Make STK Push request
    payload = {
        "BusinessShortCode": BUSINESS_SHORT_CODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": BUSINESS_SHORT_CODE,
        "PhoneNumber": phone_number,
        "CallBackURL": f"{BASE_URL}/api/v1/payments/mpesa/webhook",
        "AccountReference": account_reference,
        "TransactionDesc": f"Payment for ISP services"
    }
    
    response = await http_client.post(
        f"{MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers={"Authorization": f"Bearer {access_token}"}
    )
    
    return STKPushResponse.parse_obj(response.json())
```

#### Webhook Handling
```python
@router.post("/mpesa/webhook")
async def mpesa_webhook(webhook_data: MPesaWebhookData):
    """
    Handle M-Pesa payment confirmation webhook
    """
    try {
        # Validate webhook signature
        if not validate_webhook_signature(webhook_data):
            raise HTTPException(400, "Invalid webhook signature")
        
        # Process payment confirmation
        if webhook_data.Body.stkCallback.ResultCode == 0:
            # Payment successful
            await process_successful_payment(webhook_data)
        else:
            # Payment failed
            await process_failed_payment(webhook_data)
            
        return {"ResultCode": 0, "ResultDesc": "Success"}
        
    except Exception as e:
        logger.error(f"Webhook processing error: {e}")
        return {"ResultCode": 1, "ResultDesc": "Error"}
```

### 5.2 MikroTik RouterOS API Integration

#### Router Connection
```python
class MikroTikRouter:
    def __init__(self, host: str, username: str, password: str, port: int = 8728):
        self.host = host
        self.username = username
        self.password = password
        self.port = port
        self.connection = None
    
    async def connect(self):
        """Establish connection to MikroTik router"""
        self.connection = RouterOSConnection(
            host=self.host,
            username=self.username,
            password=self.password,
            port=self.port
        )
        await self.connection.connect()
    
    async def add_user(self, username: str, password: str, profile: str):
        """Add user to router"""
        command = [
            "/ppp/secret/add",
            f"=name={username}",
            f"=password={password}",
            f"=profile={profile}",
            "=service=pppoe"
        ]
        return await self.connection.execute(command)
    
    async def remove_user(self, username: str):
        """Remove user from router"""
        # Find user ID
        find_cmd = ["/ppp/secret/print", f"?name={username}"]
        users = await self.connection.execute(find_cmd)
        
        if users:
            user_id = users[0].get('.id')
            remove_cmd = ["/ppp/secret/remove", f"=.id={user_id}"]
            return await self.connection.execute(remove_cmd)
    
    async def set_user_profile(self, username: str, profile: str):
        """Update user profile (speed limits)"""
        find_cmd = ["/ppp/secret/print", f"?name={username}"]
        users = await self.connection.execute(find_cmd)
        
        if users:
            user_id = users[0].get('.id')
            update_cmd = [
                "/ppp/secret/set",
                f"=.id={user_id}",
                f"=profile={profile}"
            ]
            return await self.connection.execute(update_cmd)
```

#### Profile Management
```python
async def create_speed_profile(
    router: MikroTikRouter, 
    profile_name: str, 
    download_speed: int, 
    upload_speed: int
):
    """Create bandwidth profile on router"""
    command = [
        "/ppp/profile/add",
        f"=name={profile_name}",
        f"=rate-limit={upload_speed}M/{download_speed}M",
        "=only-one=yes"
    ]
    return await router.connection.execute(command)
```

## 6. Background Tasks & Scheduling

### 6.1 Celery Task Configuration

#### Task Categories
```python
# billing_tasks.py
@celery_app.task
def check_expired_services():
    """Daily task to check and suspend expired services"""
    expired_services = get_expired_services()
    for service in expired_services:
        suspend_customer_service(service.id)

@celery_app.task
def generate_invoices():
    """Daily task to generate upcoming invoices"""
    customers_due = get_customers_due_for_billing()
    for customer in customers_due:
        create_invoice(customer.id)

@celery_app.task
def send_payment_reminders():
    """Send payment reminders for overdue invoices"""
    overdue_invoices = get_overdue_invoices()
    for invoice in overdue_invoices:
        send_payment_reminder(invoice.customer_id, invoice.id)

# network_tasks.py
@celery_app.task
def sync_router_users():
    """Sync customer status with router configurations"""
    routers = get_active_routers()
    for router in routers:
        sync_router_customer_status(router.id)

@celery_app.task
def monitor_router_health():
    """Check router connectivity and status"""
    routers = get_active_routers()
    for router in routers:
        check_router_health(router.id)
```

#### Scheduling Configuration
```python
# Celery Beat Schedule
CELERY_BEAT_SCHEDULE = {
    'check-expired-services': {
        'task': 'billing_tasks.check_expired_services',
        'schedule': crontab(hour=1, minute=0),  # Daily at 1 AM
    },
    'generate-invoices': {
        'task': 'billing_tasks.generate_invoices',
        'schedule': crontab(hour=2, minute=0),  # Daily at 2 AM
    },
    'send-payment-reminders': {
        'task': 'billing_tasks.send_payment_reminders',
        'schedule': crontab(hour=9, minute=0),  # Daily at 9 AM
    },
    'sync-router-users': {
        'task': 'network_tasks.sync_router_users',
        'schedule': crontab(minute='*/30'),  # Every 30 minutes
    },
    'monitor-router-health': {
        'task': 'network_tasks.monitor_router_health',
        'schedule': crontab(minute='*/5'),  # Every 5 minutes
    },
}
```

## 7. Monitoring & Logging

### 7.1 Application Monitoring

#### Health Check Endpoints
```python
@router.get("/health")
async def health_check():
    """Basic health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "version": app_version
    }

@router.get("/health/detailed")
async def detailed_health_check():
    """Detailed health check with dependencies"""
    checks = {
        "database": await check_database_health(),
        "redis": await check_redis_health(),
        "external_apis": await check_external_apis_health()
    }
    
    overall_status = "healthy" if all(
        check["status"] == "healthy" for check in checks.values()
    ) else "unhealthy"
    
    return {
        "status": overall_status,
        "checks": checks,
        "timestamp": datetime.utcnow()
    }
```

#### Metrics Collection
```python
# Prometheus metrics
from prometheus_client import Counter, Histogram, Gauge

# Request metrics
REQUEST_COUNT = Counter(
    'http_requests_total', 
    'Total HTTP requests', 
    ['method', 'endpoint', 'status']
)

REQUEST_DURATION = Histogram(
    'http_request_duration_seconds', 
    'HTTP request duration',
    ['method', 'endpoint']
)

# Business metrics
ACTIVE_CUSTOMERS = Gauge(
    'active_customers_total', 
    'Total number of active customers'
)

PAYMENT_AMOUNT = Counter(
    'payments_total_amount', 
    'Total payment amount processed'
)
```

### 7.2 Structured Logging

#### Log Configuration
```python
import structlog

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.JSONRenderer()
    ],
    wrapper_class=structlog.stdlib.BoundLogger,
    logger_factory=structlog.stdlib.LoggerFactory(),
    context_class=dict,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()
```

#### Log Usage Examples
```python
# Business event logging
logger.info(
    "customer_created",
    customer_id=customer.id,
    customer_code=customer.customer_code,
    service_plan=customer.service_plan.name,
    user_id=current_user.id
)

logger.info(
    "payment_received",
    payment_id=payment.id,
    customer_id=payment.customer_id,
    amount=str(payment.amount),
    payment_method=payment.payment_method,
    transaction_id=payment.transaction_id
)

# Error logging
logger.error(
    "router_connection_failed",
    router_id=router.id,
    router_ip=router.ip_address,
    error_message=str(e),
    exc_info=True
)
```

## 8. Frontend Architecture

### 8.1 Component Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Layout/
│   │   ├── Navigation/
│   │   ├── Forms/
│   │   └── DataTable/
│   ├── customers/
│   │   ├── CustomerList/
│   │   ├── CustomerForm/
│   │   └── CustomerDetails/
│   ├── billing/
│   │   ├── PaymentList/
│   │   ├── InvoiceList/
│   │   └── ServicePlanForm/
│   └── network/
│       ├── RouterList/
│       ├── IPAddressManager/
│       └── NetworkMonitor/
├── hooks/
│   ├── useAuth.js
│   ├── useApi.js
│   └── useNotifications.js
├── services/
│   ├── api.js
│   ├── auth.js
│   └── websocket.js
├── store/
│   ├── authStore.js
│   ├── customerStore.js
│   └── billingStore.js
├── utils/
│   ├── formatters.js
│   ├── validators.js
│   └── constants.js
└── App.jsx
```

### 8.2 State Management (Zustand)

```javascript
// authStore.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: async (credentials) => {
        try {
          const response = await authAPI.login(credentials)
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true
          })
          return response
        } catch (error) {
          throw error
        }
      },
      
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        })
      },
      
      refreshToken: async () => {
        const { token } = get()
        if (!token) return null
        
        try {
          const response = await authAPI.refresh(token)
          set({ token: response.token })
          return response.token
        } catch (error) {
          get().logout()
          throw error
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)
```

### 8.3 API Service Layer

```javascript
// api.js
import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const { token } = useAuthStore.getState()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const { refreshToken } = useAuthStore.getState()
        await refreshToken()
        
        const { token } = useAuthStore.getState()
        originalRequest.headers.Authorization = `Bearer ${token}`
        
        return apiClient(originalRequest)
      } catch (refreshError) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }
    
    return Promise.reject(error)
  }
)

// API service methods
export const customerAPI = {
  getAll: (params) => apiClient.get('/customers', { params }),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post('/customers', data),
  update: (id, data) => apiClient.put(`/customers/${id}`, data),
  delete: (id) => apiClient.delete(`/customers/${id}`),
  suspend: (id) => apiClient.post(`/customers/${id}/suspend`),
  activate: (id) => apiClient.post(`/customers/${id}/activate`)
}

export const billingAPI = {
  getPayments: (params) => apiClient.get('/payments', { params }),
  getServicePlans: () => apiClient.get('/service-plans'),
  createServicePlan: (data) => apiClient.post('/service-plans', data),
  initiatePayment: (data) => apiClient.post('/payments/mpesa/stk-push', data)
}
```

## 9. Deployment Architecture

### 9.1 Docker Configuration

#### Backend Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

# Expose port
EXPOSE 8000

# Start application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Frontend Dockerfile
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 9.2 Docker Compose Configuration

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: isp_management
      POSTGRES_USER: isp_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://isp_user:${DB_PASSWORD}@postgres:5432/isp_management
      REDIS_URL: redis://redis:6379/0
      JWT_SECRET: ${JWT_SECRET}
      MPESA_CONSUMER_KEY: ${MPESA_CONSUMER_KEY}
      MPESA_CONSUMER_SECRET: ${MPESA_CONSUMER_SECRET}
    depends_on:
      - postgres
      - redis
    ports:
      - "8000:8000"
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  celery-worker:
    build: ./backend
    command: celery -A app.celery worker --loglevel=info
    environment:
      DATABASE_URL: postgresql://isp_user:${DB_PASSWORD}@postgres:5432/isp_management
      REDIS_URL: redis://redis:6379/0
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  celery-beat:
    build: ./backend
    command: celery -A app.celery beat --loglevel=info
    environment:
      DATABASE_URL: postgresql://isp_user:${DB_PASSWORD}@postgres:5432/isp_management
      REDIS_URL: redis://redis:6379/0
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

volumes:
  postgres_data:
```

### 9.3 Production Deployment

#### Nginx Configuration
```nginx
upstream backend {
    server backend:8000;
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Frontend
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # API
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket for real-time updates
    location /ws/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

## 10. Testing Strategy

### 10.1 Backend Testing

#### Unit Tests
```python
# test_customer_service.py
import pytest
from app.services.customer_service import CustomerService
from app.models import Customer

@pytest.mark.asyncio
async def test_create_customer(db_session):
    customer_data = {
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com",
        "phone": "+254712345678",
        "id_number": "12345678"
    }
    
    customer = await CustomerService.create_customer(customer_data)
    
    assert customer.first_name == "John"
    assert customer.email == "john@example.com"
    assert customer.customer_code is not None

@pytest.mark.asyncio
async def test_suspend_customer(db_session):
    customer = await create_test_customer()
    
    await CustomerService.suspend_customer(customer.id, "Non-payment")
    
    updated_customer = await CustomerService.get_customer(customer.id)
    assert updated_customer.is_active is False
```

#### Integration Tests
```python
# test_payment_integration.py
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_mpesa_stk_push(client: AsyncClient, auth_headers):
    payment_data = {
        "customer_id": "customer-uuid",
        "amount": 1000,
        "phone_number": "+254712345678"
    }
    
    response = await client.post(
        "/api/v1/payments/mpesa/stk-push",
        json=payment_data,
        headers=auth_headers
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "checkout_request_id" in data["data"]
```

### 10.2 Frontend Testing

#### Component Tests
```javascript
// CustomerForm.test.jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CustomerForm } from '../CustomerForm'
import { customerAPI } from '../../services/api'

jest.mock('../../services/api')

describe('CustomerForm', () => {
  test('submits form with valid data', async () => {
    const mockCreate = jest.fn().mockResolvedValue({ id: '123' })
    customerAPI.create = mockCreate

    render(<CustomerForm />)

    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: 'John' }
    })
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: 'Doe' }
    })
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'john@example.com' }
    })

    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith({
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com'
      })
    })
  })
})
```

#### E2E Tests (Playwright)
```javascript
// customer-management.spec.js
import { test, expect } from '@playwright/test'

test.describe('Customer Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('[data-testid=username]', 'admin')
    await page.fill('[data-testid=password]', 'password')
    await page.click('[data-testid=login-button]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('creates new customer', async ({ page }) => {
    await page.click('[data-testid=customers-menu]')
    await page.click('[data-testid=add-customer]')

    await page.fill('[data-testid=first-name]', 'John')
    await page.fill('[data-testid=last-name]', 'Doe')
    await page.fill('[data-testid=email]', 'john@example.com')
    await page.fill('[data-testid=phone]', '+254712345678')

    await page.click('[data-testid=save-customer]')

    await expect(page.locator('[data-testid=success-message]')).toBeVisible()
    await expect(page.locator('text=John Doe')).toBeVisible()
  })
})
```

This technical design specification provides a comprehensive blueprint for implementing the ISP Management System with clear architectural decisions, detailed API designs, security considerations, and testing strategies. 