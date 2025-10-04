'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BrandFormData } from '../create-brand-form';

interface ContactInfoStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
}

export function ContactInfoStep({ data, onUpdate }: ContactInfoStepProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Contact Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contactName">Contact Name</Label>
          <Input
            id="contactName"
            value={data.contactName}
            onChange={(e) => onUpdate({ contactName: e.target.value })}
            placeholder="Enter contact person name"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="contactEmail">Contact Email</Label>
          <Input
            id="contactEmail"
            type="email"
            value={data.contactEmail}
            onChange={(e) => onUpdate({ contactEmail: e.target.value })}
            placeholder="Enter contact email"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="contactMobile">Contact Mobile</Label>
          <Input
            id="contactMobile"
            type="tel"
            value={data.contactMobile}
            onChange={(e) => onUpdate({ contactMobile: e.target.value })}
            placeholder="Enter mobile number"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Select
            value={data.country}
            onValueChange={(value) => onUpdate({ country: value })}
          >
            <SelectTrigger className='w-full'>
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Kuwait">Kuwait</SelectItem>
              <SelectItem value="Saudi Arabia">Saudi Arabia</SelectItem>
              <SelectItem value="UAE">UAE</SelectItem>
              <SelectItem value="Qatar">Qatar</SelectItem>
              <SelectItem value="Bahrain">Bahrain</SelectItem>
              <SelectItem value="Oman">Oman</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}