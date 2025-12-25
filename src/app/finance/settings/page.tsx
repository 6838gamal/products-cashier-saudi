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

export default function FinanceSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات المالية</CardTitle>
        <CardDescription>
          تكوين الإعدادات المالية العامة، والضرائب، والعملات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">إعدادات عامة</h3>
          <div className="space-y-2">
            <Label htmlFor="fiscal-year-start">بداية السنة المالية</Label>
            <Input id="fiscal-year-start" type="date" defaultValue="2024-01-01" className="w-full md:w-[280px]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="default-currency">العملة الافتراضية</Label>
            <Select defaultValue="SAR">
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                <SelectItem value="EUR">يورو (EUR)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">إعدادات الضرائب</h3>
           <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-tax" defaultChecked />
                <Label htmlFor="enable-tax" className="mr-2">
                    تفعيل الضرائب على الفواتير
                </Label>
            </div>
          <div className="space-y-2">
            <Label htmlFor="default-tax-rate">معدل الضريبة الافتراضي (%)</Label>
            <Input id="default-tax-rate" type="number" defaultValue="15" className="w-full md:w-[280px]" />
          </div>
           <div className="space-y-2">
            <Label htmlFor="tax-number">الرقم الضريبي</Label>
            <Input id="tax-number" placeholder="ادخل الرقم الضريبي لشركتك" />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
