import { CreateBrandForm } from "../../sections/brands/create-brand-form"

export default function CreateBrandFragment(){
  return (
    <div className="container max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Brand</h1>
        <p className="text-muted-foreground mt-2">
          Follow the steps below to register your brand
        </p>
      </div>
      <CreateBrandForm />
    </div>
  )
}