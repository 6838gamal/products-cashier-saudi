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
import { useToast } from '@/hooks/use-toast';

export default function CustomerSettingsPage() {
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: 'تم الحفظ',
      description: 'تم حفظ إعدادات العميل بنجاح.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات العميل</CardTitle>
        <CardDescription>
          تكوين الإعدادات الافتراضية المتعلقة بالعملاء والتصنيفات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">الإعدادات الافتراضية</h3>
            <div className="space-y-2">
                <Label htmlFor="default-customer-type">نوع العميل الافتراضي</Label>
                <Select defaultValue="individual">
                <SelectTrigger className="w-full md:w-[280px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="individual">فرد</SelectItem>
                    <SelectItem value="company">شركة</SelectItem>
                </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                    سيتم تحديد هذا النوع تلقائيًا عند إنشاء عميل جديد.
                </p>
            </div>
             <div className="space-y-2">
                <Label htmlFor="default-payment-terms">شروط الدفع الافتراضية للعملاء الجدد (بالأيام)</Label>
                 <Select defaultValue="30">
                <SelectTrigger className="w-full md:w-[280px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="0">الدفع عند الاستلام</SelectItem>
                    <SelectItem value="15">١٥ يومًا</SelectItem>
                    <SelectItem value="30">٣٠ يومًا</SelectItem>
                    <SelectItem value="45">٤٥ يومًا</SelectItem>
                    <SelectItem value="60">٦٠ يومًا</SelectItem>
                </SelectContent>
                </Select>
            </div>
        </div>

         <div className="space-y-4">
            <h3 className="text-lg font-medium">تصنيفات العملاء</h3>
             <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-vip" />
                <Label htmlFor="enable-vip" className="mr-2">
                تفعيل تصنيف "عميل مميز (VIP)"
                </Label>
            </div>
             <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-wholesale" />
                <Label htmlFor="enable-wholesale" className="mr-2">
                تفعيل تصنيف "عميل جملة"
                </Label>
            </div>
             <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox id="enable-international" />
                <Label htmlFor="enable-international" className="mr-2">
                تفعيل تصنيف "عميل دولي"
                </Label>
            </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave}>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
