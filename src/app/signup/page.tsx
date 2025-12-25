'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useFirestore } from '@/firebase';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const createUserDocument = async (user: User) => {
    if (!firestore) {
      setError('حدث خطأ في الاتصال بقاعدة البيانات. يرجى المحاولة مرة أخرى.');
      throw new Error('Firestore is not initialized');
    }
    await setDoc(
      doc(firestore, 'users', user.uid),
      {
        email: user.email,
        displayName: user.displayName,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const handleSignup = async () => {
    setError(null);
    setLoading(true);

    if (!firestore) {
      setError("فشلت عملية تهيئة قاعدة البيانات. يرجى تحديث الصفحة والمحاولة مرة أخرى.");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await createUserDocument(userCredential.user);
      toast({
        title: 'تم إنشاء الحساب بنجاح',
        description: 'سيتم توجيهك الآن إلى صفحة تسجيل الدخول.',
      });
      router.push('/login');
    } catch (error: any) {
      console.error('Signup Error:', error);
      setError(error.message || 'حدث خطأ غير متوقع أثناء إنشاء الحساب.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);

     if (!firestore) {
      setError("فشلت عملية تهيئة قاعدة البيانات. يرجى تحديث الصفحة والمحاولة مرة أخرى.");
      setLoading(false);
      return;
    }

    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await createUserDocument(result.user);
      toast({
        title: 'تم تسجيل الدخول بنجاح',
        description: 'سيتم توجيهك الآن إلى صفحة تسجيل الدخول.',
      });
      router.push('/login');
    } catch (error: any) {
      console.error('Google Sign-in Error:', error);
      setError(error.message || 'حدث خطأ غير متوقع أثناء التسجيل باستخدام جوجل.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">إنشاء حساب جديد</CardTitle>
          <CardDescription>
            أدخل بريدك الإلكتروني وكلمة المرور لإنشاء حساب.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {error && (
            <div className="text-red-500 text-sm text-center bg-red-100 p-3 rounded-md">{error}</div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">كلمة المرور</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleSignup} disabled={loading}>
            {loading ? 'جاري الإنشاء...' : 'إنشاء حساب'}
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            التسجيل باستخدام جوجل
          </Button>
          <div className="mt-4 text-center text-sm">
            لديك حساب بالفعل؟{' '}
            <Link href="/login" className="underline">
              تسجيل الدخول
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
