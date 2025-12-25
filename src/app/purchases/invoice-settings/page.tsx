'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export default function PurchaseInvoiceSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات فواتير الشراء</CardTitle>
        <CardDescription>
          تكوين الإعدادات الافتراضية لفواتير الموردين.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="purchase-invoice-prefix">بادئة فاتورة الشراء</Label>
          <Input id="purchase-invoice-prefix" defaultValue="PI-" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="default-payment-terms">
            شروط الدفع الافتراضية للموردين (بالأيام)
          </Label>
          <Input id="default-payment-terms" type="number" defaultValue="30" />
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <Checkbox id="auto-create-payment" />
          <Label htmlFor="auto-create-payment" className="mr-2">
            إنشاء قيد دفعة تلقائيًا عند تسجيل فاتورة شراء كـ "مدفوعة"
          </Label>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
