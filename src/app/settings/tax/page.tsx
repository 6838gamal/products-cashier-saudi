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
import { PlusCircle, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const taxRates = [
  { id: 'vat', name: 'ضريبة القيمة المضافة (VAT)', rate: 15, isDefault: true },
  { id: 'zero', name: 'ضريبة صفرية', rate: 0, isDefault: false },
];

export default function TaxSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الضرائب</CardTitle>
        <CardDescription>
          إدارة معدلات الضرائب المطبقة في فواتيرك.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم الضريبة</TableHead>
              <TableHead>المعدل (%)</TableHead>
              <TableHead>افتراضي</TableHead>
              <TableHead className="text-right">إجراء</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taxRates.map((tax) => (
              <TableRow key={tax.id}>
                <TableCell className="font-medium">{tax.name}</TableCell>
                <TableCell>{tax.rate.toFixed(2)}%</TableCell>
                <TableCell>{tax.isDefault ? 'نعم' : 'لا'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Button variant="outline" size="sm" className="mt-4">
          <PlusCircle className="ml-2 h-4 w-4" />
          إضافة معدل ضريبة
        </Button>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>حفظ التغييرات</Button>
      </CardFooter>
    </Card>
  );
}
