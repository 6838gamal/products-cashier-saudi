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

const colorSwatches = [
  { name: 'اللون الأساسي', variable: '--primary', default: 'hsl(224 64% 32%)' },
  { name: 'اللون الثانوي', variable: '--secondary', default: 'hsl(210 40% 96.1%)' },
  { name: 'اللون المميز', variable: '--accent', default: 'hsl(159 58% 52%)' },
  { name: 'الخلفية', variable: '--background', default: 'hsl(206 100% 97%)' },
];

export default function BrandingPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>شعار وألوان النظام</CardTitle>
        <CardDescription>
          تخصيص المظهر المرئي للتطبيق ليتناسب مع هوية علامتك التجارية.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label>ألوان الواجهة الرئيسية</Label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {colorSwatches.map(swatch => (
                    <div key={swatch.name} className="flex items-center gap-2">
                        <Input type="color" defaultValue={swatch.default.slice(4, -1).split(' ').map((c, i) => i === 0 ? parseInt(c) : parseInt(c.slice(0, -1))).reduce((hex, c, i) => hex + (i === 0 ? (c | 1 << 8).toString(16).slice(1) : ''), '#')} className="w-10 h-10 p-1" />
                        <div>
                            <p className="text-sm font-medium">{swatch.name}</p>
                            <p className="text-xs text-muted-foreground">{swatch.default}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ الألوان</Button>
      </CardFooter>
    </Card>
  );
}
