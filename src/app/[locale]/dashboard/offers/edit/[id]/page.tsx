import { EditOfferFormClient } from "@/components/dashboard/sections/offers/edit-offer/edit-offer-form-client";

interface EditOfferPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function EditOfferPage({ params }: EditOfferPageProps) {
  const { id } = await params;
  
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Offer</h1>
        <p className="text-muted-foreground">Update the offer details</p>
      </div>
      <EditOfferFormClient offerId={id} />
    </div>
  );
}