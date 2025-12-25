'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot, doc, deleteDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Role {
  id: string;
  name: string;
  description: string;
}

export default function ManageRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const rolesCollection = collection(firestore, 'users', user.uid, 'employee-roles');
      const unsubscribe = onSnapshot(rolesCollection, (snapshot: QuerySnapshot) => {
        const rolesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Role[];
        setRoles(rolesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (roleId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'employee-roles', roleId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الدور بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting role: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الدور.',
      });
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>إدارة أدوار الموظفين</CardTitle>
          <CardDescription>
            إنشاء وتعديل صلاحيات وأدوار الموظفين في النظام.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/employees/roles/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة دور جديد
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم الدور</TableHead>
                <TableHead>الوصف</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map(role => (
                <TableRow key={role.id}>
                  <TableCell className="font-medium">{role.name}</TableCell>
                  <TableCell>{role.description}</TableCell>
                  <TableCell className="text-right">
                      <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/employees/roles/edit/${role.id}`}>تعديل</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(role.id)}>
                          حذف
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
