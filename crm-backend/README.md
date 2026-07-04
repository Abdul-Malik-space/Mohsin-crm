# CRM Backend Updated

Yeh updated backend aapke CRM frontend ke liye ready base hai. Is mein Auth, Dynamic Roles & Permissions, Leads, Customers, Follow-ups, Deals, Proposals, Invoices, Payments, Customer Ledger, Projects, Tasks, Calendar, Documents, Services, Communications, Reports, Team, Automations, Notifications, Activity Logs aur Settings modules add hain.

## 1. Folder ko place karna

Is folder ko apne main CRM folder ke andar rakh dein:

```bash
CRM/
  frontend/
  backend/
```

## 2. Install

```bash
cd backend
npm install
```

## 3. MongoDB link add karna

`.env` file open karen aur sirf `MONGO_URI` mein apna MongoDB Atlas/local link paste kar dein.

```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/crm_db?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=change_this_to_a_long_random_secret_key_before_deploying
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SEED_ADMIN_NAME=Admin User
SEED_ADMIN_EMAIL=admin@ardrixas.com
SEED_ADMIN_PASSWORD=Admin@12345
```

Server MongoDB link ke baghair bhi start ho jayega, lekin database wali APIs tab chalengi jab valid `MONGO_URI` add hoga.

## 4. Roles + Admin seed karna

MongoDB link add karne ke baad:

```bash
npm run seed
```

Default login:

```txt
Email: admin@ardrixas.com
Password: Admin@12345
```

## 5. Server run

```bash
npm run dev
```

Test:

```txt
GET http://localhost:5000/
GET http://localhost:5000/api/health
```

## 6. Login API

```txt
POST http://localhost:5000/api/auth/login
```

Body:

```json
{
  "email": "admin@ardrixas.com",
  "password": "Admin@12345"
}
```

Response se token milega. Protected APIs mein header add karen:

```txt
Authorization: Bearer <token>
```

## 7. Role Based Permissions

Default roles:

- Admin
- Manager
- Sales Agent
- Finance
- Support
- Viewer

Modules:

```txt
dashboard, leads, customers, followups, deals, proposals, invoices, payments, ledger, projects, tasks, calendar, documents, services, communications, reports, team, automations, notifications, activitylogs, settings
```

Actions:

```txt
View, Create, Edit, Delete, Convert, Payments, Won/Lost, Reassign, Export, Send, Approve, Reconcile
```

Role APIs:

```txt
GET    /api/roles
POST   /api/roles
GET    /api/roles/:id
PUT    /api/roles/:id
DELETE /api/roles/:id
```

## 8. Important module APIs

### Leads

```txt
GET    /api/leads
POST   /api/leads
GET    /api/leads/:id
PUT    /api/leads/:id
DELETE /api/leads/:id
POST   /api/leads/:id/convert
```

Lead convert body example:

```json
{
  "createCustomer": true,
  "createDeal": true,
  "dealAmount": 50000,
  "dealStage": "Requirement Taken",
  "notes": "Converted after successful call"
}
```

### Deals

```txt
GET    /api/deals
POST   /api/deals
PUT    /api/deals/:id/won
PUT    /api/deals/:id/lost
GET    /api/deals/:id
PUT    /api/deals/:id
DELETE /api/deals/:id
```

Deal won body example:

```json
{
  "createInvoice": true,
  "dueDate": "2026-07-30"
}
```

### Proposals

```txt
GET    /api/proposals
POST   /api/proposals
PUT    /api/proposals/:id/status
POST   /api/proposals/:id/convert-to-invoice
GET    /api/proposals/:id
PUT    /api/proposals/:id
DELETE /api/proposals/:id
```

Proposal body example:

```json
{
  "title": "Website SEO Proposal",
  "customer": "ABC Client",
  "phone": "03000000000",
  "email": "client@example.com",
  "service": "SEO",
  "validUntil": "2026-07-30",
  "items": [
    { "service": "SEO", "description": "Monthly SEO package", "quantity": 1, "unitPrice": 50000 }
  ],
  "taxRate": 0,
  "discount": 0
}
```

### Invoices

```txt
GET    /api/invoices
POST   /api/invoices
POST   /api/invoices/:id/payments
GET    /api/invoices/:id
PUT    /api/invoices/:id
DELETE /api/invoices/:id
```

Invoice payment body:

```json
{
  "amount": 10000,
  "paymentMethod": "Bank Transfer",
  "referenceNo": "TXN-001",
  "paymentDate": "2026-06-30"
}
```

### Payments

```txt
GET    /api/payments
POST   /api/payments
GET    /api/payments/:id
PUT    /api/payments/:id
DELETE /api/payments/:id
```

### Ledger

```txt
GET    /api/ledger/clients
POST   /api/ledger/clients
GET    /api/ledger/clients/:id
PUT    /api/ledger/clients/:id
DELETE /api/ledger/clients/:id
GET    /api/ledger/clients/:clientId/statement
POST   /api/ledger/clients/:clientId/recalculate

GET    /api/ledger/transactions
POST   /api/ledger/transactions
GET    /api/ledger/transactions/:id
PUT    /api/ledger/transactions/:id
DELETE /api/ledger/transactions/:id
```

Invoices aur payments ke saath ledger automatically update hota hai.

### Documents Upload

```txt
POST /api/documents/upload
```

Thunder Client/Postman mein Body type `form-data` rakhain:

```txt
file      -> actual file
 title     -> document title
 client    -> client name
 category  -> Proposal / Contract / Invoice / Receipt / Report / Design / Other
```

Uploaded files yahan save hon gi:

```txt
backend/uploads/documents
```

Public URL example:

```txt
http://localhost:5000/uploads/documents/<filename>
```

## 9. Standard CRUD modules

In modules mein standard APIs hain:

```txt
customers, followups, projects, tasks, calendar, documents, services, communications, automations, notifications
```

Pattern:

```txt
GET    /api/<module>
POST   /api/<module>
GET    /api/<module>/:id
PUT    /api/<module>/:id
DELETE /api/<module>/:id
```

## 10. Reports

```txt
GET /api/dashboard
GET /api/reports/sales
GET /api/reports/financial
GET /api/reports/productivity
GET /api/reports/customers
GET /api/activitylogs
```

## 11. Frontend env

Frontend `.env` mein:

```env
VITE_API_URL=http://localhost:5000/api
```

Login ke baad token localStorage mein save karen aur har request ke headers mein bhejen.
