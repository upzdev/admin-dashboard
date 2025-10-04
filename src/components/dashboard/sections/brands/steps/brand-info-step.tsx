'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';
import { BrandFormData } from '../create-brand-form';
import apiClient from '@/lib/axios';
import { Skeleton } from '@/components/ui/skeleton';

interface Category {
  id: number;
  categoryName: string;
  isActive: boolean;
}

interface SubCategory {
  id: number;
  nameAr: string;
  nameEn: string;
}

interface BrandInfoStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
}

export function BrandInfoStep({ data, onUpdate }: BrandInfoStepProps) {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  // Fetch categories
  const { data: categoriesResponse } = useQuery({
    queryKey: ['brand-categories'],
    queryFn: async () => {
      const response = await apiClient.get('/brand-categories');
      return response.data;
    },
  });

  // Fetch subcategories when category changes
  const { data: subcategoriesResponse, isLoading: isLoadingSubcategories } = useQuery({
    queryKey: ['brand-subcategories', data.brandCategoryId],
    queryFn: async () => {
      if (!data.brandCategoryId || data.brandCategoryId === 0) return null;
      const response = await apiClient.get(
        `/brand-categories/subcategories-of-category/${data.brandCategoryId}`
      );
      return response.data;
    },
    enabled: !!data.brandCategoryId && data.brandCategoryId !== 0,
  });

  const categories: Category[] = categoriesResponse?.data?.filter((cat: Category) => cat.isActive) || [];
  const subcategories: SubCategory[] = subcategoriesResponse?.data?.subCategories || [];

  const handleFileChange = (field: 'logo' | 'banner', file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (field === 'logo') {
          setLogoPreview(reader.result as string);
        } else {
          setBannerPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
      onUpdate({ [field]: file });
    } else {
      if (field === 'logo') {
        setLogoPreview(null);
      } else {
        setBannerPreview(null);
      }
      onUpdate({ [field]: undefined });
    }
  };

  const handleCategoryChange = (value: string) => {
    onUpdate({ 
      brandCategoryId: parseInt(value),
      subCategoryIds: [] // Reset subcategories when category changes
    });
  };

  const handleSubcategoryToggle = (subcategoryId: number) => {
    const currentIds = data.subCategoryIds || [];
    const newIds = currentIds.includes(subcategoryId)
      ? currentIds.filter(id => id !== subcategoryId)
      : [...currentIds, subcategoryId];
    onUpdate({ subCategoryIds: newIds });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Brand Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input
              id="brandName"
              value={data.brandName}
              onChange={(e) => onUpdate({ brandName: e.target.value })}
              placeholder="Enter brand name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="brandNameAr">Brand Name (Arabic)</Label>
            <Input
              id="brandNameAr"
              value={data.brandNameAr}
              onChange={(e) => onUpdate({ brandNameAr: e.target.value })}
              placeholder="أدخل اسم العلامة التجارية"
              dir="rtl"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={data.displayName}
              onChange={(e) => onUpdate({ displayName: e.target.value })}
              placeholder="Enter display name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={data.brandCategoryId?.toString() || ''}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className='w-full'>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Subcategories */}
        {data.brandCategoryId !== 0 && (
          <div className="space-y-2">
            <Label>Subcategories</Label>
            {isLoadingSubcategories ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : subcategories.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {subcategories.map(subcategory => (
                  <div key={subcategory.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`subcategory-${subcategory.id}`}
                      checked={data.subCategoryIds.includes(subcategory.id)}
                      onCheckedChange={() => handleSubcategoryToggle(subcategory.id)}
                    />
                    <Label
                      htmlFor={`subcategory-${subcategory.id}`}
                      className="text-sm cursor-pointer"
                    >
                      {subcategory.nameEn}
                    </Label>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No subcategories available for this category
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Brand Logo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {logoPreview ? (
                <div className="relative">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="w-full h-32 object-contain rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleFileChange('logo', null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload logo
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileChange('logo', e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Brand Banner</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bannerPreview ? (
                <div className="relative">
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleFileChange('banner', null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload banner
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileChange('banner', e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}