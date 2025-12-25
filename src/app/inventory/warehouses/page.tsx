'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface Warehouse {
  id: string;
  name: string;
  location: string;
  status: 'نشط' | 'تحت الصيانة';
}

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const warehousesCollection = collection(firestore, 'users', user.uid, 'warehouses');
      const unsubscribe = onSnapshot(warehousesCollection, (snapshot: QuerySnapshot) => {
        const warehousesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Warehouse[];
        setWarehouses(warehousesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (warehouseId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'warehouses', warehouseId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف المستودع بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting warehouse: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف المستودع.',
      });
    }
  };

  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>المستودعات</CardTitle>
                <CardDescription>إدارة مواقع المستودعات وتتبع المخزون فيها.</CardDescription>
            </div>
            <Button asChild>
                <Link href="/inventory/warehouses/new">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إضافة مستودع
                </Link>
            </Button>
        </CardHeader>
        <CardContent>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>المعرف</TableHead>
                    <TableHead>اسم المستودع</TableHead>
                    <TableHead>الموقع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {warehouses.map(wh => (
                    <TableRow key={wh.id}>
                        <TableCell className="font-medium">{wh.id.substring(0, 7).toUpperCase()}</TableCell>
                        <TableCell>{wh.name}</TableCell>
                        <TableCell>{wh.location}</TableCell>
                        <TableCell>
                            <Badge
                                variant={wh.status === 'نشط' ? 'default' : 'secondary'}
                                className={
                                    wh.status === 'نشط'
                                    ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                                    : 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30'
                                }
                            >
                                {wh.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link href={`/inventory/warehouses/edit/${wh.id}`}>تعديل</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>عرض المخزون</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(wh.id)}>حذف</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
  );
}
