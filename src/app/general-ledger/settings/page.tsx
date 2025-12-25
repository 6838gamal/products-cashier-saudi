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
import { Separator } from '@/components/ui/separator';

export default function GeneralLedgerSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الحسابات العامة</CardTitle>
        <CardDescription>
          تكوين الإعدادات الافتراضية المتعلقة بدفتر الأستاذ العام والتقارير.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">القيود اليومية</h3>
          <div className="space-y-2">
            <Label htmlFor="journal-prefix">بادئة القيود اليومية</Label>
            <Input id="journal-prefix" defaultValue="JV-" className="w-full md:w-[280px]" />
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox id="auto-post" />
            <Label htmlFor="auto-post" className="mr-2">
                ترحيل القيود تلقائيًا من الوحدات الأخرى (المبيعات، المشتريات)
            </Label>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">إهلاك الأصول</h3>
           <div className="space-y-2">
            <Label htmlFor="depreciation-method">طريقة الإهلاك الافتراضية</Label>
            <Select defaultValue="straight-line">
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="straight-line">القسط الثابت</SelectItem>
                <SelectItem value="declining-balance">القسط المتناقص</SelectItem>
                <SelectItem value="units-of-production">وحدات الإنتاج</SelectItem>
              </SelectContent>
            </Select>
          </div>
           <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox id="auto-depreciation-entry" />
            <Label htmlFor="auto-depreciation-entry" className="mr-2">
                إنشاء قيد إهلاك شهري تلقائي
            </Label>
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
