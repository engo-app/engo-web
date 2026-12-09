import { RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useGetHealthQuery } from '@/features/health/healthApi';

export function App() {
  const { data, isLoading, isError, refetch } = useGetHealthQuery();

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-2xl font-bold tracking-tight">
            <span className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span>engo.</span>
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {isLoading && 'Đang kết nối API...'}
              {isError && '🔴 Mất kết nối API'}
              {data && `🟢 API: ${data.status} | DB: ${data.database}`}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Thử gõ một từ vựng..." />
          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => toast.success('UI Engo đã sẵn sàng!')}
            >
              Kiểm tra giao diện
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Kiểm tra lại kết nối API"
              onClick={() => void refetch()}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
