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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function SupplierSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الموردين</CardTitle>
        <CardDescription>
          تكوين الإعدادات الافتراضية المتعلقة بالموردين.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="default-supplier-category">
            فئة المورد الافتراضية
          </Label>
          <Select>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="اختر فئة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="raw-materials">مورد مواد خام</SelectItem>
              <SelectItem value="services">مورد خدمات</SelectItem>
              <SelectItem value="equipment">مورد معدات</SelectItem>
              <SelectItem value="other">أخرى</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
