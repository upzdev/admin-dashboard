'use client';

import { useRouter, useParams } from 'next/navigation';
import { DataTable } from '@/components/ui/data-table/data-table';
import { createBrandColumns } from './brands-data-columns';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { usePermissions } from '@/hooks/use-auth';

export function BrandsList() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string || 'en';
  const { can } = usePermissions();

  const handleView = (brandId: string) => {
    return null
    // router.push(`/${locale}/dashboard/brands/${brandId}`);
  };

  const handleEdit = (brandId: string) => {
    // router.push(`/${locale}/dashboard/brands/${brandId}/edit`);
    return null
  };

  const handleAddBrand = () => {
    router.push(`/${locale}/dashboard/brands/new`);
  };

  const columns = createBrandColumns(handleView, handleEdit);
  
  const filterableColumns = [
    {
      id: 'accountStatus',
      title: 'Status',
      options: [
        { label: 'Active', value: 'Active' },
        { label: 'Pending', value: 'Pending' },
        { label: 'Inactive', value: 'Inactive' },
      ],
    },
    {
      id: 'categoryName',  // Changed from category.categoryName
      title: 'Category',
      options: [
        { label: 'Restaurants', value: 'Restaurants' },
        { label: 'Fast Food', value: 'Fast Food' },
        { label: 'Café', value: 'Café' },
      ],
    },
    {
      id: 'country',  // Changed from contactInfo.country
      title: 'Country',
      options: [
        { label: 'Kuwait', value: 'Kuwait' },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Brands</h1>
        <p className="text-muted-foreground">
          Manage your brands and their details
        </p>
      </div>
      
      <DataTable
        columns={columns}
        queryKey="brands"
        apiUrl="/brand/list"
        searchPlaceholder="Search brands..."
        filterableColumns={filterableColumns}
        actions={
          can('BRAND', 'CREATE') && (
            <Button size="sm" onClick={handleAddBrand}>
              <Plus className="h-4 w-4 mr-2" />
              Add Brand
            </Button>
          )
        }
      />
    </div>
  );
}