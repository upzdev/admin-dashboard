import { AddOfferFormClient } from "@/components/dashboard/sections/offers/add-offer/add-offer-form-client";

export default function AddOfferPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create New Offer</h1>
        <p className="text-muted-foreground">
          Fill in the details to create a new offer
        </p>
      </div>
      <AddOfferFormClient />
    </div>
  );
}
