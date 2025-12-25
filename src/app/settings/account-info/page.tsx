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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Upload } from 'lucide-react';

export default function AccountInfoPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>معلومات الحساب</CardTitle>
        <CardDescription>
          تحديث معلومات شركتك وتفاصيل الاتصال.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <Avatar className="h-20 w-20">
            <AvatarFallback>ش ع</AvatarFallback>
          </Avatar>
          <div className="grid gap-2">
            <h3 className="font-medium">شعار الشركة</h3>
            <p className="text-sm text-muted-foreground">
              يفضل أن تكون الأبعاد 256x256 بكسل.
            </p>
            <Button variant="outline" size="sm">
              <Upload className="ml-2 h-4 w-4" />
              تغيير الشعار
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="company-name">اسم الشركة</Label>
            <Input id="company-name" defaultValue="عالم المطابخ والألمنيوم" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-email">البريد الإلكتروني للشركة</Label>
            <Input
              id="company-email"
              type="email"
              defaultValue="contact@kitchen-world.com"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="company-phone">رقم الهاتف</Label>
            <Input id="company-phone" type="tel" defaultValue="+966112345678" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">الموقع الإلكتروني</Label>
            <Input id="website" defaultValue="www.kitchen-world.com" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">العنوان</Label>
          <Input id="address" defaultValue="طريق الملك فهد، الرياض، المملكة العربية السعودية" />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ التغييرات</Button>
      </CardFooter>
    </Card>
  );
}
