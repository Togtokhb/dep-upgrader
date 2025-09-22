// Moving by-git-repo.tsx to scan/git-repo.tsx
'use client';

import { type FC } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Search, Loader } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { httpPost } from '@/lib/http';
import { toast } from 'sonner';

interface ComponentProps {
  onScanComplete: (result: ScanResult | null) => void;
  onLoading: (isLoading: boolean) => void;
}

type FormData = {
  gitUrl: string;
  accessToken?: string;
};

const GitRepoScan: FC<ComponentProps> = ({ onScanComplete, onLoading }) => {
  const { register, handleSubmit, formState } = useForm<FormData>();
  const { isSubmitting } = formState;
  const onSubmit = handleSubmit(async (data) => {
    onLoading(true);
    try {
      const result = await httpPost<APIResponse<ScanResult>>('/api/scan/git-repo', data);
      onScanComplete(result.data);
    } catch (error: any) {
      onScanComplete(null);
      toast.error(error?.message || 'Failed to scan', {
        description: error?.detail
      });
    } finally {
      onLoading(false);
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-6"
    >
      <div className="grid gap-2">
        <Label htmlFor="gitUrl">Git Repository URL</Label>
        <Input
          id="gitUrl"
          type="url"
          placeholder="https://github.com/user/repo"
          autoComplete="off"
          required
          {...register('gitUrl')}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="accessToken">Access Token (Optional)</Label>
        <Input
          id="accessToken"
          type="password"
          placeholder="For private repositories"
          autoComplete="off"
          {...register('accessToken')}
        />
      </div>
      <div>
        <Button
          type="submit"
          className="min-w-[200px] cursor-pointer"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader className="animate-spin" /> : <Search />}
          Start Scan
        </Button>
      </div>
    </form>
  );
};

export default GitRepoScan;
