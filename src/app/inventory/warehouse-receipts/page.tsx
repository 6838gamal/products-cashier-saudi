'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface WarehouseReceipt {
    id: string;
    type: 'إذن إضافة' | 'إذن صرف' | 'إذن تحويل';
    date: any;
    warehouseName: string;
    status: 'مكتمل' | 'قيد التنفيذ' | 'ملغي';
}

export default function WarehouseReceiptsPage() {
  const [receipts, setReceipts] = useState<WarehouseReceipt[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
        const receiptsCollection = collection(firestore, 'users', user.uid, 'warehouse-receipts');
        const unsubscribe = onSnapshot(receiptsCollection, (snapshot: QuerySnapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            })) as WarehouseReceipt[];
            setReceipts(data);
        });
        return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (id: string) => {
    if (!user || !firestore) return;
    try {
        await deleteDoc(doc(firestore, 'users', user.uid, 'warehouse-receipts', id));
        toast({
            title: 'تم الحذف',
            description: 'تم حذف الإذن المخزني بنجاح.',
        });
    } catch (error) {
        console.error('Error deleting warehouse receipt: ', error);
        toast({
            variant: 'destructive',
            title: 'خطأ',
            description: 'حدث خطأ أثناء حذف الإذن المخزني.',
        });
    }
  };

  return (
    <Card>
      <CardHeader  className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>إدارة الإذون المخزنية</CardTitle>
            <CardDescription>تتبع استلام وصرف وتحويل البضائع من المستودعات.</CardDescription>
        </div>
         <Button asChild>
          <Link href="/inventory/warehouse-receipts/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إنشاء إذن مخزني
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الإذن</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>المستودع</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map(receipt => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-medium">{receipt.id.substring(0, 7).toUpperCase()}</TableCell>
                    <TableCell>{receipt.type}</TableCell>
                    <TableCell>{receipt.date?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                    <TableCell>{receipt.warehouseName}</TableCell>
                    <TableCell>
                      <Badge variant={
                          receipt.status === 'مكتمل' ? 'default' :
                          receipt.status === 'قيد التنفيذ' ? 'secondary' :
                          'destructive'
                      }
                      className={
                          receipt.status === 'مكتمل'
                            ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                            : receipt.status === 'قيد التنفيذ'
                            ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30'
                            : 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                      }
                      >
                      {receipt.status}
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
                            <Link href={`/inventory/warehouse-receipts/edit/${receipt.id}`}>عرض</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>طباعة</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(receipt.id)}>
                            إلغاء
                          </DropdownMenuItem>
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
