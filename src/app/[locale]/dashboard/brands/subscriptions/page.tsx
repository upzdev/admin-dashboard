import { AddSubscriptionForm } from "@/components/dashboard/sections/brands/add-subscription-form";

export default function ManageSubscriptionsPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Manage Subscriptions
        </h2>
      </div>
      <div className="mt-8 flex justify-center">
        <AddSubscriptionForm />
      </div>
    </div>
  );
}
