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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Save } from 'lucide-react';

export default function TermsAndConditionsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>الشروط والأحكام</CardTitle>
        <CardDescription>
          إدارة قوالب الشروط والأحكام التي تظهر في عروض الأسعار والفواتير.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="quote-terms">الشروط والأحكام لعروض الأسعار</Label>
          <Textarea
            id="quote-terms"
            rows={8}
            defaultValue={`- الأسعار صالحة لمدة 30 يومًا من تاريخ عرض السعر.
- الدفعة الأولى 50% عند توقيع العقد.
- يتم تحديد موعد التسليم بعد استلام الدفعة الأولى.`}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="invoice-terms">الشروط والأحكام للفواتير</Label>
          <Textarea
            id="invoice-terms"
            rows={8}
            defaultValue={`- يرجى دفع المبلغ المستحق خلال 15 يومًا من تاريخ الفاتورة.
- سيتم تطبيق رسوم تأخير بنسبة 1.5% شهريًا على الفواتير المتأخرة.
- جميع المبيعات نهائية.`}
          />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>
          <Save className="ml-2 h-4 w-4" />
          حفظ التغييرات
        </Button>
      </CardFooter>
    </Card>
  );
}
