# ISP Management System - Product Requirements Document (PRD)

## 1. Executive Summary

### 1.1 Product Overview
Complete ISP Back-Office and Billing Automation system designed specifically for small Kenyan ISPs (25-100+ customers). The system automates customer management, M-Pesa billing integration, and network access control via MikroTik routers.

### 1.2 Target Market
- Small to medium ISPs in Kenya
- Initial capacity: 25 customers (scalable to 100+)
- Focus on automation and operational efficiency

### 1.3 Business Objectives
- Automate customer billing and onboarding processes
- Eliminate manual router management tasks
- Enable seamless M-Pesa payment processing
- Provide modern, secure administrative interface
- Support both IPv4 and IPv6 addressing

## 2. User Personas & Use Cases

### 2.1 Primary Users

#### ISP Administrator
- **Role**: System administrator managing day-to-day operations
- **Goals**: Efficient customer management, automated billing, network control
- **Pain Points**: Manual processes, payment tracking, router configuration

#### ISP Owner/Manager  
- **Role**: Business owner overseeing operations
- **Goals**: Business insights, revenue tracking, operational oversight
- **Pain Points**: Lack of visibility, manual reporting, operational inefficiencies

#### Customer (End User)
- **Role**: Internet service subscriber
- **Goals**: Reliable service, easy payment, service transparency
- **Pain Points**: Service interruptions, payment difficulties, lack of communication

### 2.2 Core Use Cases

#### UC1: Customer Management
- Register new customers with service plans
- Store customer details and IP assignments
- Suspend/reactivate customer accounts
- Manage customer service history

#### UC2: Billing & Payments
- Define and manage service plans
- Track billing cycles and payment due dates
- Process M-Pesa payments automatically
- Handle payment confirmations via webhooks
- Auto-suspend services for non-payment

#### UC3: Network Access Control
- Add/remove users on MikroTik routers
- Enable/disable customer accounts
- Enforce bandwidth limits per service plan
- Monitor network usage and status

#### UC4: Admin Dashboard Operations
- Secure login with JWT authentication
- View customer lists and details
- Manage service plans and pricing
- Review payment logs and history
- Generate operational reports

## 3. Functional Requirements

### 3.1 Customer Management Module

#### FR1.1 Customer Registration
- **Priority**: High
- **Description**: Register new customers with complete profile information
- **Acceptance Criteria**:
  - Capture customer personal details (name, contact, address)
  - Assign unique customer ID
  - Select service plan from available options
  - Assign IPv4/IPv6 addresses
  - Set service activation date
  - Generate customer account credentials

#### FR1.2 Service Plan Assignment
- **Priority**: High
- **Description**: Assign and modify customer service plans
- **Acceptance Criteria**:
  - Select from predefined service plans
  - Set custom pricing if needed
  - Define bandwidth limits
  - Set service duration/validity period
  - Track plan change history

#### FR1.3 Account Management
- **Priority**: High
- **Description**: Suspend and reactivate customer accounts
- **Acceptance Criteria**:
  - Manual suspension with reason
  - Automatic suspension for non-payment
  - Reactivation process
  - Service status tracking
  - Activity logging

### 3.2 Billing & Payment Module

#### FR2.1 Service Plan Management
- **Priority**: High
- **Description**: Define and manage internet service plans
- **Acceptance Criteria**:
  - Create service plans with speed/bandwidth limits
  - Set pricing and billing frequency
  - Define plan validity periods
  - Enable/disable plans
  - Version control for plan changes

#### FR2.2 Billing Cycle Management
- **Priority**: High
- **Description**: Track customer billing cycles and due dates
- **Acceptance Criteria**:
  - Calculate next billing date
  - Track payment status
  - Generate payment reminders
  - Handle pro-rated billing
  - Manage billing history

#### FR2.3 M-Pesa Integration
- **Priority**: High
- **Description**: Integrate with Safaricom M-Pesa Daraja API
- **Acceptance Criteria**:
  - Process STK Push payments
  - Handle payment confirmations via webhooks
  - Auto-renew services upon payment
  - Reconcile payments with customer accounts
  - Handle payment failures gracefully

#### FR2.4 Auto-Suspension
- **Priority**: High
- **Description**: Automatically suspend services for non-payment
- **Acceptance Criteria**:
  - Check payment status daily
  - Suspend access after grace period
  - Send notifications before suspension
  - Log suspension activities
  - Provide reactivation path

### 3.3 Network Access Control Module

#### FR3.1 MikroTik Router Integration
- **Priority**: High
- **Description**: Integrate with MikroTik RouterOS API
- **Acceptance Criteria**:
  - Connect to router via API
  - Add/remove user profiles
  - Configure bandwidth limits
  - Enable/disable user access
  - Monitor connection status

#### FR3.2 IP Address Management
- **Priority**: High
- **Description**: Manage IPv4 and IPv6 address assignments
- **Acceptance Criteria**:
  - Assign static IP addresses
  - Track IP usage and availability
  - Support both IPv4 and IPv6
  - Handle IP conflicts
  - Maintain IP assignment history

#### FR3.3 Bandwidth Management
- **Priority**: High
- **Description**: Enforce service plan bandwidth limits
- **Acceptance Criteria**:
  - Configure upload/download speeds
  - Apply Fair Usage Policy if applicable
  - Monitor bandwidth usage
  - Handle speed changes dynamically
  - Report usage statistics

### 3.4 Admin Dashboard Module

#### FR4.1 Authentication & Authorization
- **Priority**: High
- **Description**: Secure admin access with JWT authentication
- **Acceptance Criteria**:
  - Login with username/password
  - JWT token generation and validation
  - Role-based access control
  - Session management
  - Password reset functionality

#### FR4.2 Customer Management Interface
- **Priority**: High
- **Description**: Web interface for customer operations
- **Acceptance Criteria**:
  - List all customers with search/filter
  - View customer details and service history
  - Edit customer information
  - Suspend/reactivate accounts
  - Add notes and comments

#### FR4.3 Service Plan Management Interface
- **Priority**: High
- **Description**: Interface for managing service plans
- **Acceptance Criteria**:
  - Create new service plans
  - Edit existing plans
  - Set pricing and bandwidth limits
  - Enable/disable plans
  - View plan usage statistics

#### FR4.4 Payment Management Interface
- **Priority**: High
- **Description**: Interface for payment tracking and management
- **Acceptance Criteria**:
  - View payment logs and history
  - Track pending payments
  - Manual payment entry
  - Payment reconciliation tools
  - Generate payment reports

## 4. Non-Functional Requirements

### 4.1 Performance Requirements
- **Response Time**: < 2 seconds for all user interactions
- **Throughput**: Support 100+ concurrent users
- **Availability**: 99.5% uptime
- **Scalability**: Handle 100+ customers initially, scalable to 1000+

### 4.2 Security Requirements
- **Authentication**: JWT-based authentication
- **Authorization**: Role-based access control
- **Data Encryption**: HTTPS for all communications
- **Input Validation**: Server-side validation for all inputs
- **Audit Logging**: Track all administrative actions

### 4.3 Compatibility Requirements
- **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Mobile Responsive**: Support for tablets and mobile devices
- **API Compatibility**: RESTful API design
- **Database**: PostgreSQL or MySQL support

### 4.4 Reliability Requirements
- **Data Backup**: Daily automated backups
- **Error Handling**: Graceful error handling and recovery
- **Monitoring**: System health monitoring
- **Logging**: Comprehensive application logging

## 5. Integration Requirements

### 5.1 M-Pesa Daraja API
- **STK Push**: Initiate customer payments
- **Payment Notifications**: Real-time payment confirmations
- **Payment Queries**: Check payment status
- **Webhook Handling**: Process payment callbacks

### 5.2 MikroTik RouterOS API
- **User Management**: Add/remove/modify users
- **Bandwidth Control**: Set and modify speed limits
- **Connection Monitoring**: Track user connections
- **Configuration Management**: Router configuration updates

### 5.3 Notification Services (Optional)
- **SMS Integration**: Payment and service notifications
- **WhatsApp API**: Customer communication
- **Email Notifications**: Administrative alerts

## 6. Data Requirements

### 6.1 Customer Data
- Personal information (name, contact, address)
- Service details (plan, IP addresses, connection info)
- Billing information (payment history, due dates)
- Account status and activity logs

### 6.2 Service Plan Data
- Plan specifications (speed, data limits, pricing)
- Plan versions and change history
- Usage statistics and reporting data

### 6.3 Payment Data
- Payment transactions and confirmations
- M-Pesa transaction records
- Billing cycles and payment schedules
- Financial reporting data

### 6.4 Network Data
- Router configurations and status
- IP address assignments and availability
- Bandwidth usage statistics
- Network monitoring data

## 7. Compliance & Regulatory

### 7.1 Data Protection
- Compliance with Kenyan Data Protection Act
- Customer data privacy and security
- Data retention policies
- Right to data deletion

### 7.2 Financial Compliance
- Payment processing regulations
- Tax reporting requirements
- Anti-money laundering compliance
- Financial audit trails

## 8. Success Metrics

### 8.1 Operational Metrics
- Reduction in manual processes (target: 80%)
- Customer onboarding time (target: < 30 minutes)
- Payment processing automation (target: 95%)
- Network management efficiency (target: 90% automated)

### 8.2 Business Metrics
- Customer satisfaction scores
- Revenue tracking accuracy
- Operational cost reduction
- System uptime and reliability

### 8.3 Technical Metrics
- API response times
- System availability
- Error rates and resolution times
- User adoption rates

## 9. Project Phases

### Phase 1: Project Setup & Foundation
- Tech stack setup and environment configuration
- Database schema design and implementation
- Basic authentication and authorization

### Phase 2: Customer Management
- Customer CRUD operations
- Basic admin interface
- Customer service plan assignments

### Phase 3: Billing System
- Service plan management
- Billing cycle tracking
- Payment processing foundation

### Phase 4: M-Pesa Integration
- Daraja API integration
- Payment webhook handling
- Automatic service renewal

### Phase 5: MikroTik Integration
- RouterOS API integration
- User profile management
- Bandwidth control automation

### Phase 6: Admin Dashboard
- Complete admin interface
- Reporting and analytics
- User management features

### Phase 7: Notifications & Alerts
- SMS/WhatsApp integration
- Automated notifications
- Customer communication tools

### Phase 8: Production Deployment
- VPS setup and configuration
- SSL/HTTPS implementation
- Monitoring and backup systems

## 10. Risks & Mitigation

### 10.1 Technical Risks
- **M-Pesa API Integration**: Complexity and documentation challenges
  - *Mitigation*: Early integration testing, vendor support engagement
- **MikroTik API Reliability**: Network connectivity and API stability
  - *Mitigation*: Error handling, retry mechanisms, fallback procedures

### 10.2 Business Risks
- **Regulatory Changes**: Changes in telecom or financial regulations
  - *Mitigation*: Regular compliance reviews, flexible architecture
- **Scalability Challenges**: Unexpected growth beyond current capacity
  - *Mitigation*: Cloud-native architecture, horizontal scaling design

### 10.3 Security Risks
- **Data Breaches**: Customer and financial data security
  - *Mitigation*: Strong encryption, security audits, access controls
- **Payment Fraud**: Fraudulent payment attempts
  - *Mitigation*: Payment validation, transaction monitoring, audit trails   