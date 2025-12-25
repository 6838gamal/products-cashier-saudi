'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
import { Separator } from '@/components/ui/separator';

export default function AccountSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الحساب</CardTitle>
        <CardDescription>
          إدارة إعدادات اللغة والمنطقة الزمنية وتفضيلات الإشعارات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">تفضيلات اللغة والمنطقة</h3>
          <div className="space-y-2">
            <Label htmlFor="language">اللغة</Label>
            <Select defaultValue="ar">
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">العربية</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">المنطقة الزمنية</Label>
            <Select defaultValue="Asia/Riyadh">
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Asia/Riyadh">(GMT+03:00) Riyadh</SelectItem>
                <SelectItem value="Asia/Dubai">(GMT+04:00) Dubai</SelectItem>
                <SelectItem value="America/New_York">(GMT-04:00) New York</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Separator />
        <div className="space-y-4">
          <h3 className="text-lg font-medium">الأمان</h3>
          <div className="space-y-2">
            <Label htmlFor="current-password">كلمة المرور الحالية</Label>
            <Input id="current-password" type="password" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
            <Input id="new-password" type="password" />
          </div>
          <Button variant="outline">تغيير كلمة المرور</Button>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
