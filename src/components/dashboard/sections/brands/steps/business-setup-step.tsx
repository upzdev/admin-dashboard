'use client';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, X } from 'lucide-react';
import { BrandFormData } from '../create-brand-form';

interface BusinessSetupStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
}

export function BusinessSetupStep({ data, onUpdate }: BusinessSetupStepProps) {
  const handleContractUpload = (files: FileList | null) => {
    if (files) {
      const newContracts = [...data.contracts, ...Array.from(files)];
      onUpdate({ contracts: newContracts });
    }
  };

  const removeContract = (index: number) => {
    const newContracts = data.contracts.filter((_, i) => i !== index);
    onUpdate({ contracts: newContracts });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Business Configuration</h3>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cashback Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="enableCashBack">Enable Cashback</Label>
              <Switch
                id="enableCashBack"
                checked={data.enableCashBack}
                onCheckedChange={(checked) => onUpdate({ enableCashBack: checked })}
              />
            </div>
            
            {data.enableCashBack && (
              <div className="space-y-2">
                <Label htmlFor="cashBackRate">Cashback Rate (%)</Label>
                <Input
                  id="cashBackRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={data.cashBackRate}
                  onChange={(e) => onUpdate({ cashBackRate: parseFloat(e.target.value) })}
                  placeholder="Enter cashback rate"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reward Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="enableReward">Enable Rewards</Label>
              <Switch
                id="enableReward"
                checked={data.enableReward}
                onCheckedChange={(checked) => onUpdate({ enableReward: checked })}
              />
            </div>
            
            {data.enableReward && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="rewardValue">Reward Value</Label>
                  <Input
                    id="rewardValue"
                    type="number"
                    min="0"
                    value={data.rewardValue}
                    onChange={(e) => onUpdate({ rewardValue: parseInt(e.target.value) })}
                    placeholder="Enter reward value"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="orderCount">Orders to Earn Reward</Label>
                  <Input
                    id="orderCount"
                    type="number"
                    min="1"
                    value={data.orderCountToEarnReward}
                    onChange={(e) => onUpdate({ orderCountToEarnReward: parseInt(e.target.value) })}
                    placeholder="Number of orders required"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Commission Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="commission">UPZ Commission Rate (%)</Label>
              <Input
                id="commission"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={data.upzCommissionRate}
                onChange={(e) => onUpdate({ upzCommissionRate: parseFloat(e.target.value) })}
                placeholder="Enter commission rate"
                required
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contract Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {data.contracts.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{file.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeContract(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          
          <label className="flex items-center justify-center p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
            <div className="text-center">
              <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <span className="text-sm text-muted-foreground">
                Click to upload contracts
              </span>
            </div>
            <input
              type="file"
              className="hidden"
              multiple
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleContractUpload(e.target.files)}
            />
          </label>
        </CardContent>
      </Card>
    </div>
  );
}