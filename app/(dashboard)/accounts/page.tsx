import { AccountList } from "@/components/accounts/AccountList";

export default function AccountsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Accounts</h1>
        <p className="text-sm text-muted-foreground">Manage your financial accounts.</p>
      </div>
      <AccountList />
    </div>
  );
}
