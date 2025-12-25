'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Edit, PlusCircle } from 'lucide-react';
import Link from 'next/link';

const templates = [
  {
    name: 'قالب عصري',
    description: 'تصميم نظيف واحترافي بخطوط واضحة وألوان محايدة.',
    image: 'https://picsum.photos/seed/10/600/400',
    isDefault: true,
  },
  {
    name: 'قالب كلاسيكي',
    description: 'تصميم تقليدي يركز على سهولة القراءة والمعلومات الأساسية.',
    image: 'https://picsum.photos/seed/11/600/400',
    isDefault: false,
  },
  {
    name: 'قالب إبداعي',
    description: 'تصميم جريء مع مساحة للشعار واستخدام مميز للألوان.',
    image: 'https://picsum.photos/seed/12/600/400',
    isDefault: false,
  },
];

export default function InvoiceTemplatesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="text-2xl font-bold">قوالب الفواتير الجاهزة</h1>
            <p className="text-muted-foreground">
                اختر، خصص، وأنشئ قوالب فواتير تعكس هوية علامتك التجارية.
            </p>
        </div>
        <Button asChild>
          <Link href="#">
            <PlusCircle className="ml-2 h-4 w-4" />
            إنشاء قالب جديد
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.name} className="overflow-hidden">
            <div className="relative">
                <img src={template.image} alt={template.name} className="aspect-video w-full object-cover" />
                {template.isDefault && <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">افتراضي</div>}
            </div>
            <CardHeader>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription className="h-10">{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button variant="outline" size="sm" className="w-full">
                <Eye className="ml-2 h-4 w-4" />
                معاينة
              </Button>
              <Button size="sm" className="w-full">
                <Edit className="ml-2 h-4 w-4" />
                تخصيص
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
