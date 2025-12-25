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
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function ProductSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات المنتجات</CardTitle>
        <CardDescription>
          تكوين الإعدادات الافتراضية للمنتجات الجديدة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">الإعدادات الافتراضية للمنتج</h3>
            <div className="space-y-2">
                <Label htmlFor="default-product-type">نوع المنتج الافتراضي</Label>
                <Select defaultValue="storable">
                <SelectTrigger className="w-[280px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="storable">منتج قابل للتخزين</SelectItem>
                    <SelectItem value="consumable">منتج استهلاكي</SelectItem>
                    <SelectItem value="service">خدمة</SelectItem>
                </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                    النوع الذي سيتم تحديده تلقائيًا عند إنشاء منتج جديد.
                </p>
            </div>
        </div>
         <div className="space-y-4">
          <h3 className="text-lg font-medium">الوحدات</h3>
           <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-multiple-units" />
                <Label htmlFor="enable-multiple-units" className="mr-2">
                تفعيل وحدات قياس متعددة
                </Label>
            </div>
             <p className="text-sm text-muted-foreground">
                السماح باستخدام وحدات مختلفة لنفس المنتج (مثل: قطعة، كرتون، متر مربع).
            </p>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-medium">الأرقام التسلسلية والباركود</h3>
           <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-serial-numbers" />
                <Label htmlFor="enable-serial-numbers" className="mr-2">
                تفعيل تتبع الأرقام التسلسلية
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
