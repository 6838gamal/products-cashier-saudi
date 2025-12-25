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

export default function InventorySettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات المخزون</CardTitle>
        <CardDescription>
          تكوين الإعدادات العامة المتعلقة بنظام المخزون.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">طريقة تقييم المخزون</h3>
          <Select defaultValue="fifo">
            <SelectTrigger className="w-full md:w-[280px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fifo">الوارد أولاً يصرف أولاً (FIFO)</SelectItem>
              <SelectItem value="lifo">الوارد أخيراً يصرف أولاً (LIFO)</SelectItem>
              <SelectItem value="avg">متوسط التكلفة المرجح</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            اختر الطريقة المحاسبية لتقييم تكلفة البضاعة المباعة.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium">تنبيهات المخزون</h3>
           <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-low-stock-alerts" defaultChecked />
                <Label htmlFor="enable-low-stock-alerts" className="mr-2">
                تفعيل تنبيهات انخفاض المخزون
                </Label>
            </div>
             <div className="space-y-2">
                <Label htmlFor="low-stock-threshold">حد المخزون المنخفض (وحدة)</Label>
                <Input id="low-stock-threshold" type="number" defaultValue="10" className="w-full md:w-[280px]" />
                <p className="text-sm text-muted-foreground">
                    سيتم إرسال تنبيه عندما يصل مخزون المنتج إلى هذا الحد.
                </p>
            </div>
        </div>

      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
