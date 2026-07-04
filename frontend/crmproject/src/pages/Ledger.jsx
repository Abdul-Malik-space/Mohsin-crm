import PageTitle from "../components/PageTitle";
import LiveModuleManager from "../components/LiveModuleManager";

const ledgerClientsConfig = {
  title: "Ledger Clients",
  subtitle: "Customer ledger client accounts connected with MongoDB",
  endpoint: "/ledger/clients",
  recordName: "ledger client",
  fields: [
    { name: "name", label: "Name", required: true },
    { name: "company", label: "Company" },
    { name: "segment", label: "Segment" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone" },
    { name: "creditLimit", label: "Credit Limit", type: "number", defaultValue: 0 },
    { name: "openingBalance", label: "Opening Balance", type: "number", defaultValue: 0 },
    { name: "owner", label: "Owner", defaultValue: "Admin User" },
    { name: "status", label: "Status", type: "select", options: ["Active", "Inactive"], defaultValue: "Active" },
  ],
  columns: ["name", "company", "phone", "creditLimit", "openingBalance", "currentBalance", "status"],
};

const ledgerTransactionsConfig = {
  title: "Ledger Transactions",
  subtitle: "Read-only list of invoice/payment ledger entries. New entries are auto-created from invoices/payments.",
  endpoint: "/ledger/transactions",
  recordName: "ledger transaction",
  readOnly: true,
  fields: [],
  columns: ["date", "type", "reference", "description", "debit", "credit", "balanceDue", "status"],
};

function Ledger() {
  return (
    <div className="space-y-5">
      <PageTitle title="Customer Ledger" subtitle="Live customer ledger clients and transactions" />
      <LiveModuleManager config={ledgerClientsConfig} />
      <LiveModuleManager config={ledgerTransactionsConfig} />
    </div>
  );
}

export default Ledger;
