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

export default function SmtpSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الـ SMTP</CardTitle>
        <CardDescription>
          تكوين خادم البريد الإلكتروني الخاص بك لإرسال الفواتير والإشعارات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="smtp-server">خادم SMTP</Label>
            <Input id="smtp-server" placeholder="smtp.example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="smtp-port">المنفذ</Label>
            <Input id="smtp-port" placeholder="587" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="smtp-user">اسم المستخدم</Label>
            <Input id="smtp-user" placeholder="user@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="smtp-password">كلمة المرور</Label>
            <Input id="smtp-password" type="password" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="smtp-security">الأمان</Label>
          <Select>
            <SelectTrigger className="w-full md:w-[280px]">
              <SelectValue placeholder="اختر نوع الأمان" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">بدون</SelectItem>
              <SelectItem value="ssl">SSL/TLS</SelectItem>
              <SelectItem value="starttls">STARTTLS</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-between gap-2">
        <Button variant="outline" className="w-full sm:w-auto">إرسال بريد إلكتروني تجريبي</Button>
        <Button className="w-full sm:w-auto">حفظ الإعدادات</Button>
      </CardFooter>
    </Card>
  );
}
