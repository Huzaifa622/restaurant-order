# Restaurant QR Ordering SaaS — Developer Brief

## Product Vision

Build a multi-tenant SaaS platform where restaurants can create digital menus, generate QR codes for tables, and allow customers to place orders directly from their phones without downloading an app.

The platform should help restaurants:

* reduce waiter dependency  
* modernize ordering  
* improve customer experience  
* track orders digitally

---

# Recommended Tech Stack

Frontend:

* Next.js  
* TypeScript  
* Tailwind

Backend:

* Supabase  
* PostgreSQL  
* Supabase Auth  
* Supabase Storage

Hosting:

* Vercel

Architecture:

* Multi-tenant SaaS

---

# User Roles

## Restaurant Admin

Can:

* manage menu  
* manage orders  
* manage tables  
* generate QR codes  
* manage staff

## Staff

Can:

* receive orders  
* update order status

## Customer

Can:

* scan QR  
* view menu  
* place order  
* pay online

No login required for customers.

---

# MVP Features

## 1\. Restaurant Onboarding

Restaurant can:

* create account  
* add restaurant details  
* upload logo  
* create menu

---

## 2\. Menu Management

Restaurant can:

* create categories  
* add food items  
* upload images  
* set prices  
* add variants/extras

Example: Burger

* Cheese extra  
* Fries combo  
* Drink combo

---

## 3\. QR Code System

Generate unique QR code:

* per restaurant OR  
* per table

Customer scans:

* opens digital menu instantly

---

## 4\. Customer Ordering Flow

Customer can:

* browse menu  
* add items to cart  
* place order  
* add notes  
* select table number

Optional:

* online payment later

---

## 5\. Order Management Dashboard

Restaurant receives live orders.

Statuses:

* Pending  
* Preparing  
* Ready  
* Delivered

Kitchen-friendly interface required.

---

## 6\. Table Management

Restaurant can:

* create tables  
* assign QR codes  
* monitor active orders

---

## 7\. Analytics Dashboard

Basic analytics:

* top-selling items  
* daily sales  
* order volume  
* peak hours

---

# AI Features (Phase 2\)

## AI Menu Import

Restaurant uploads:

* PDF menu OR  
* image

AI automatically:

* extracts items  
* categorizes menu  
* generates descriptions

---

## AI Food Image Enhancement

Improve low-quality food images automatically.

---

## AI Sales Insights

Examples:

* best-selling items  
* weak-performing items  
* upsell recommendations

---

# UI/UX Direction

Style:

* modern  
* minimal  
* mobile-first

Customer flow should be extremely simple.

No app installation required.

---

# Multi-Tenant Architecture

Every restaurant should have:

* isolated data  
* custom menu  
* unique QR codes  
* separate dashboard

Potential future:

* custom subdomains  
* branded pages

---

# Deliverables

Phase 1:

* onboarding  
* menu system  
* QR generation  
* ordering system  
* dashboard

Phase 2:

* AI features  
* payments  
* POS integrations  
* WhatsApp ordering

---

# Important Notes

Goal is fast deployment and validation.

DO NOT spend time on:

* complicated animations  
* enterprise-level architecture  
* unnecessary features

Focus on:

* speed  
* stability  
* restaurant usability

Priority: Simple product that works reliably.  
