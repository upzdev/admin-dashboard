import EditBrandForm from "@/components/dashboard/sections/brands/edit-brand-form";

interface EditBrandPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function EditBrandPage({ params }: EditBrandPageProps) {
  const { id } = await params;
  return <EditBrandForm brandId={id} />;
}
