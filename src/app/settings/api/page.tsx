'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, RefreshCw } from 'lucide-react';

export default function ApiPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>API Keys</CardTitle>
        <CardDescription>
          إدارة مفاتيح API للوصول البرمجي إلى حسابك.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="api-key">مفتاح API الخاص بك</Label>
          <div className="flex items-center gap-2">
            <Input
              id="api-key"
              readOnly
              value="********************************"
              className="font-mono"
            />
            <Button variant="outline" size="icon">
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            حافظ على سرية مفتاح API الخاص بك. لا تشاركه مع أي شخص.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
