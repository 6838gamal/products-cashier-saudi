'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { navLinks } from '@/lib/nav-links';

export default function SettingsPage() {
  const settingsLinks = navLinks.find((link) => link.href === '/settings')?.subLinks || [];

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>مركز الإعدادات</CardTitle>
          <CardDescription>
            إدارة وتكوين جميع جوانب حسابك وتطبيقك من هنا.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {settingsLinks.map((link) => (
              <Card key={link.href}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {link.label}
                  </CardTitle>
                  {link.icon}
                </CardHeader>
                <CardContent>
                  <Button asChild size="sm" className="w-full mt-4">
                    <Link href={link.href}>اذهب</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
