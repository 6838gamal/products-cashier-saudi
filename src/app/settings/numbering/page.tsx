'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const series = [
  { id: 'invoice', label: 'الفواتير', prefix: 'INV-', next: '00125' },
  { id: 'quote', label: 'عروض الأسعار', prefix: 'Q-', next: '00089' },
  { id: 'purchase_invoice', label: 'فواتير الشراء', prefix: 'PI-', next: '00042' },
  { id: 'customer', label: 'العملاء', prefix: 'CUST-', next: '00103' },
];

export default function NumberingSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الترقيم المتسلسل</CardTitle>
        <CardDescription>
          تخصيص البادئات والأرقام التالية للمستندات والسجلات المختلفة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {series.map((s) => (
          <div key={s.id} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 items-end gap-4">
            <div className="space-y-2">
              <Label>{s.label}</Label>
              <Input value={s.prefix} />
            </div>
            <div className="space-y-2">
              <Label>الرقم التالي</Label>
              <Input value={s.next} />
            </div>
            <div className="text-sm text-muted-foreground md:col-span-1">
              مثال: {s.prefix}
              {s.next}
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ التغييرات</Button>
      </CardFooter>
    </Card>
  );
}
