'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const apps = [
  {
    name: 'Google Drive',
    description: 'مزامنة الملفات والمستندات مع حسابك في Google Drive.',
    logo: 'https://cdn-icons-png.flaticon.com/512/5968/5968260.png',
    connected: true,
  },
  {
    name: 'Slack',
    description: 'إرسال إشعارات وتنبيهات إلى قنوات Slack الخاصة بك.',
    logo: 'https://cdn-icons-png.flaticon.com/512/2111/2111615.png',
    connected: false,
  },
  {
    name: 'Zapier',
    description: 'ربط حسابك بآلاف التطبيقات الأخرى عبر Zapier.',
    logo: 'https://cdn.zapier.com/zapier/images/releases/2023-01-24/zapier-logo.png',
    connected: false,
  },
];

export default function AppManagementPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إدارة التطبيقات والتكاملات</CardTitle>
        <CardDescription>
          ربط حسابك مع تطبيقات وخدمات أخرى لتوسيع وظائفه.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <Card key={app.name}>
            <CardHeader className="flex flex-row items-start gap-4 space-y-0">
              <img src={app.logo} alt={app.name} className="w-10 h-10" />
              <div className="flex-1">
                <CardTitle>{app.name}</CardTitle>
                <CardDescription className="mt-1 h-14">
                  {app.description}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                variant={app.connected ? 'destructive' : 'default'}
                className="w-full"
              >
                {app.connected ? 'قطع الاتصال' : 'اتصال'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
