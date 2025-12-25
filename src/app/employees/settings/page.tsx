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
import { Separator } from '@/components/ui/separator';

export default function EmployeeSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الموظفين والموارد البشرية</CardTitle>
        <CardDescription>
          تكوين الإعدادات العامة المتعلقة بالموظفين، الرواتب، والإجازات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">تسلسل أرقام الموظفين</h3>
          <div className="space-y-2">
            <Label htmlFor="employee-prefix">بادئة رقم الموظف</Label>
            <Input id="employee-prefix" defaultValue="EMP-" className="w-full md:w-[280px]" />
          </div>
        </div>
        <Separator />
        <div className="space-y-4">
          <h3 className="text-lg font-medium">إعدادات الرواتب</h3>
          <div className="space-y-2">
            <Label htmlFor="payroll-day">يوم دفع الرواتب الشهري</Label>
            <Input
              id="payroll-day"
              type="number"
              defaultValue="28"
              className="w-full md:w-[280px]"
            />
            <p className="text-sm text-muted-foreground">
              سيتم إنشاء مسير الرواتب بناءً على هذا اليوم.
            </p>
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox id="enable-gosi" defaultChecked />
            <Label htmlFor="enable-gosi" className="mr-2">
              تفعيل حساب التأمينات الاجتماعية (GOSI) تلقائيًا
            </Label>
          </div>
        </div>
        <Separator />
        <div className="space-y-4">
          <h3 className="text-lg font-medium">إعدادات الإجازات</h3>
          <div className="space-y-2">
            <Label htmlFor="annual-leave-balance">
              الرصيد السنوي الافتراضي للإجازات (بالأيام)
            </Label>
            <Input
              id="annual-leave-balance"
              type="number"
              defaultValue="21"
              className="w-full md:w-[280px]"
            />
          </div>
           <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox id="carry-over" />
            <Label htmlFor="carry-over" className="mr-2">
              السماح بترحيل رصيد الإجازات للسنة التالية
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
