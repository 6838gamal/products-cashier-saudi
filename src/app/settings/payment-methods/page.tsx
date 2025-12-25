'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { CreditCard, Landmark, CircleDollarSign } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const paymentMethods = [
  {
    id: 'credit-card',
    name: 'بطاقات الائتمان (Stripe)',
    icon: <CreditCard className="h-6 w-6" />,
    enabled: true,
  },
  {
    id: 'bank-transfer',
    name: 'التحويل البنكي',
    icon: <Landmark className="h-6 w-6" />,
    enabled: true,
  },
  {
    id: 'cash',
    name: 'الدفع النقدي',
    icon: <CircleDollarSign className="h-6 w-6" />,
    enabled: false,
  },
];

export default function PaymentMethodsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>طرق الدفع</CardTitle>
        <CardDescription>
          تفعيل وإدارة بوابات الدفع وطرق استلام الأموال.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {paymentMethods.map((method, index) => (
          <React.Fragment key={method.id}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {method.icon}
                <div>
                  <h3 className="font-medium">{method.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {method.enabled ? 'مفعل' : 'معطل'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch defaultChecked={method.enabled} />
                <Button variant="ghost" size="sm">
                  إعداد
                </Button>
              </div>
            </div>
            {index < paymentMethods.length - 1 && <Separator />}
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  );
}
