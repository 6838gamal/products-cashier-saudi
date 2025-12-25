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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';

export default function SalesSettingsPage() {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>إعدادات المبيعات</CardTitle>
          <CardDescription>
            تكوين إعدادات الفواتير والضرائب والقوالب المتعلقة بالمبيعات.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="invoice-prefix">بادئة الفاتورة</Label>
            <Input id="invoice-prefix" defaultValue="INV-" className="w-full md:w-auto" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="default-payment-terms">شروط الدفع الافتراضية (بالأيام)</Label>
            <Input id="default-payment-terms" type="number" defaultValue="30" className="w-full md:w-auto" />
          </div>
           <div className="space-y-2">
            <Label htmlFor="default-tax-rate">معدل الضريبة الافتراضي</Label>
            <Select defaultValue="15">
              <SelectTrigger className="w-full md:w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">بدون ضريبة</SelectItem>
                <SelectItem value="10">١٠٪</SelectItem>
                <SelectItem value="15">١٥٪ (قيمة مضافة)</SelectItem>
                <SelectItem value="20">٢٠٪</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox id="send-reminders" />
            <Label htmlFor="send-reminders" className="mr-2">
              إرسال تذكيرات تلقائية للفواتير المتأخرة
            </Label>
          </div>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
          <CardTitle>قوالب البريد الإلكتروني</CardTitle>
          <CardDescription>
            تخصيص محتوى البريد الإلكتروني الذي يتم إرساله مع الفواتير وعروض الأسعار.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="invoice-email-template">قالب البريد الإلكتروني للفاتورة</Label>
                <Textarea id="invoice-email-template" rows={8} defaultValue={`مرحباً [اسم العميل]،

تجدون مرفقاً الفاتورة [رقم الفاتورة] بمبلغ [المبلغ].
تاريخ الاستحقاق هو [تاريخ الاستحقاق].

شكراً لكم،
[اسم الشركة]`} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="quote-email-template">قالب البريد الإلكتروني لعرض السعر</Label>
                <Textarea id="quote-email-template" rows={8} defaultValue={`مرحباً [اسم العميل]،

تجدون مرفقاً عرض السعر [رقم عرض السعر] بناءً على طلبكم.

يسعدنا الإجابة على أي استفسارات لديكم.

شكراً لكم،
[اسم الشركة]`} />
            </div>
        </CardContent>
         <CardFooter className="justify-end">
            <Button>حفظ التغييرات</Button>
         </CardFooter>
      </Card>
    </div>
  );
}
