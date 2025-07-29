## **📌 ISP Management System – Project Overview (PDF content)**

---

# **🌐 ISP Management System**

**Complete ISP Back-Office and Billing Automation for Small Kenyan ISPs![][image1]**

---

## **✅ Overview**

This system is designed for small ISPs in Kenya (\~25 customers to start, scalable to 100+). It automates customer management, billing with M-Pesa, and network access control via MikroTik routers.

---

## **✅ Features**

### **1️⃣ Customer Management**

* Register new customers

* Assign and manage service plans

* Store customer details, including IPv4 and IPv6 assignments

* Suspend/reactivate accounts via admin dashboard

---

### **2️⃣ Billing and Payments**

* Define service plans (e.g. speed, duration, price)

* Track start and expiry dates

* Auto-suspend on expiry

* **M-Pesa Daraja API** integration

  * Receive payments

  * Auto-renew subscriptions

  * Webhook for payment confirmations

---

### **3️⃣ Network Access Control**

* Connect to **MikroTik RouterOS API**

* Automate:

  * Adding/removing users on the router

  * Enabling/disabling accounts

  * Enforcing plan speed limits

* Support for IPv4 and IPv6

---

### **4️⃣ Admin Dashboard**

* Secure admin login (JWT authentication)

* View and manage customer list

* Manage service plans

* View payment logs

* Suspend/reactivate user accounts

---

### **5️⃣ Notifications (Optional)**

* SMS or WhatsApp API integration

* Alerts for:

  * Payment received

  * Near expiry

  * Account expired

---

### **6️⃣ Production-Ready & Secure**

* JWT Authentication

* HTTPS support

* Input validation

* Modular, maintainable code

* Designed for deployment on VPS (Ubuntu 22.04 recommended)

---

## **✅ Tech Stack**

| Layer | Recommended Technology |
| ----- | ----- |
| **Backend** | Python 3.10+, FastAPI |
| **Frontend** | React.js with Tailwind CSS |
| **Database** | PostgreSQL or MySQL |
| **Payments** | M-Pesa Daraja REST API |
| **Router Management** | MikroTik RouterOS API (Python) |
| **Deployment** | VPS Hosting (e.g. Linode, Safaricom Cloud) |

---

## **✅ Project Phases**

1️⃣ **Phase 1**: Project Setup

* Tech stack selection

* Folder structure

* Environment setup

* Database schema

2️⃣ **Phase 2**: Customer Management

* CRUD API endpoints

* Admin UI

3️⃣ **Phase 3**: Billing System

* Define/manage plans

* Track payments and expiry

* Auto-suspend on expiry

4️⃣ **Phase 4**: M-Pesa Integration

* Safaricom Daraja API integration

* Webhook for payment confirmations

5️⃣ **Phase 5**: MikroTik Integration

* Add/remove/disable user profiles

* Automate access control

6️⃣ **Phase 6**: Admin Dashboard

* Secure login

* Customer list

* Plan management

* Payment logs

7️⃣ **Phase 7**: Notifications

* SMS/WhatsApp integration

* Alerts for near expiry, expiry, payments

8️⃣ **Phase 8**: Deployment

* VPS hosting

* Database setup

* SSL/HTTPS

---

## **✅ Goals**

✔ Automate customer billing and onboarding  
 ✔ Eliminate manual router management  
 ✔ Enable seamless M-Pesa payments  
 ✔ Provide a modern, secure admin interface  
 ✔ Support both IPv4 and IPv6 addressing

---

## **✅ Deployment-Ready**

* Designed for Ubuntu VPS

* HTTPS/SSL recommended

* JWT authentication for security

* Easy database setup with PostgreSQL or MySQL

---

---
