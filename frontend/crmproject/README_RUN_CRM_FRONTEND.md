# CRM Frontend Connected Version

## Run steps

1. Backend must be running first:

```bash
cd E:\SoftWareHouse\CRM\crm-backend
npm run dev
```

2. Frontend run:

```bash
cd E:\SoftWareHouse\CRM\frontend\crmproject
npm install
npm run dev
```

3. Open:

```text
http://localhost:5173/login
```

4. Default login after backend seed:

```text
Email: admin@ardrixas.com
Password: Admin@12345
```

## What is connected

- Login page with backend JWT
- Protected dashboard and pages
- Topbar logout
- Dashboard live stats from `/api/dashboard`
- Dashboard live add/edit/delete for Leads, Customers, Deals and Tasks
- CRUD pages connected with backend for:
  - Leads
  - Customers
  - Follow-ups
  - Deals
  - Proposals
  - Invoices
  - Payments
  - Ledger clients and transactions
  - Projects
  - Tasks
  - Calendar
  - Documents
  - Services
  - Communications
  - Automations
  - Notifications
  - Activity Logs
- Team page connected with roles and users
- Reports page connected with backend reports

## Important

Data is stored in your MongoDB Atlas database through backend. If you add/delete a record in frontend, refresh MongoDB Atlas Data Explorer and you will see the change in `crm_db` collections.
