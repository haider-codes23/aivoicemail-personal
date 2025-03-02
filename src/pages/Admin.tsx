
import { WebhookDisplay } from "@/components/admin/WebhookDisplay";
import { UsersList } from "@/components/admin/UsersList";
import { HttpExtensionSetup } from "@/components/admin/HttpExtensionSetup";

export default function Admin() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <HttpExtensionSetup />
      <WebhookDisplay />
      <UsersList />
    </div>
  );
}
