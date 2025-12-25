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

interface PriceList {
    id: string;
    name: string;
    currency: string;
    customerGroup: string;
    status: 'نشط' | 'غير نشط';
}

export default function PriceListsPage() {
    const [priceLists, setPriceLists] = useState<PriceList[]>([]);
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    useEffect(() => {
        if (user && firestore) {
            const priceListsCollection = collection(firestore, 'users', user.uid, 'price-lists');
            const unsubscribe = onSnapshot(priceListsCollection, (snapshot: QuerySnapshot) => {
                const listsData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                })) as PriceList[];
                setPriceLists(listsData);
            });
            return () => unsubscribe();
        }
    }, [firestore, user]);

    const handleDelete = async (listId: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, 'price-lists', listId));
            toast({
                title: 'تم الحذف',
                description: 'تم حذف قائمة الأسعار بنجاح.',
            });
        } catch (error) {
            console.error('Error deleting price list: ', error);
            toast({
                variant: 'destructive',
                title: 'خطأ',
                description: 'حدث خطأ أثناء حذف قائمة الأسعار.',
            });
        }
    };


  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>قوائم الأسعار</CardTitle>
                <CardDescription>إنشاء وإدارة قوائم أسعار مختلفة للعملاء والمجموعات.</CardDescription>
            </div>
            <Button asChild>
                <Link href="/inventory/price-lists/new">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إنشاء قائمة أسعار
                </Link>
            </Button>
        </CardHeader>
        <CardContent>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>المعرف</TableHead>
                    <TableHead>اسم القائمة</TableHead>
                    <TableHead>العملة</TableHead>
                    <TableHead>مجموعة العملاء</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {priceLists.map(list => (
                    <TableRow key={list.id}>
                        <TableCell className="font-medium">{list.id.substring(0,7).toUpperCase()}</TableCell>
                        <TableCell>{list.name}</TableCell>
                        <TableCell>{list.currency}</TableCell>
                        <TableCell>{list.customerGroup}</TableCell>
                        <TableCell>
                             <Badge
                                variant={list.status === 'نشط' ? 'default' : 'outline'}
                                className={
                                    list.status === 'نشط'
                                    ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                                    : ''
                                }
                            >
                                {list.status}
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
                                    <Link href={`/inventory/price-lists/edit/${list.id}`}>تعديل</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>تكرار</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(list.id)}>حذف</DropdownMenuItem>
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
