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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Mail, Phone } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

interface Contact {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  customerType: string;
}

export default function ContactListPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      const customersCollection = collection(
        firestore,
        'users',
        user.uid,
        'customers'
      );
      const unsubscribe = onSnapshot(customersCollection, (snapshot: QuerySnapshot) => {
        const contactsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Contact[];
        setContacts(contactsData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('');
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>قائمة الاتصال بالعملاء</CardTitle>
        <CardDescription>
          جميع جهات اتصال عملائك في مكان واحد.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الاسم</TableHead>
                <TableHead>البريد الإلكتروني</TableHead>
                <TableHead>رقم الهاتف</TableHead>
                <TableHead>الشركة</TableHead>
                <TableHead className="text-right">إجراءات التواصل</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map(contact => (
                <TableRow key={contact.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{getInitials(contact.customerName)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{contact.customerName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{contact.email}</TableCell>
                  <TableCell>{contact.phone}</TableCell>
                  <TableCell>{contact.customerType === 'شركة' ? contact.customerName : 'فرد'}</TableCell>
                  <TableCell className="text-right">
                      <Button variant="outline" size="icon" className="ml-2" asChild>
                          <a href={`mailto:${contact.email}`}><Mail className="h-4 w-4" /></a>
                      </Button>
                      <Button variant="outline" size="icon" asChild>
                          <a href={`tel:${contact.phone}`}><Phone className="h-4 w-4" /></a>
                      </Button>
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
