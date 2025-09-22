'use client';

import { type FC } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { httpPost } from '@/lib/http';

interface ComponentProps {
  onScanComplete: (result: ScanResult | null) => void;
  onLoading: (isLoading: boolean) => void;
}

type IFormData = {
  file: FileList;
};

const FileUploadScan: FC<ComponentProps> = ({ onScanComplete, onLoading }) => {
  const { register, handleSubmit, formState } = useForm<IFormData>();
  const { isSubmitting } = formState;

  const onSubmit = handleSubmit(async (data) => {
    if (!data.file || data.file.length === 0) {
      toast.error('Please select a file');
      return;
    }

    onLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', data.file[0]);

      const result = await httpPost<APIResponse<ScanResult>>('/api/scan/file-upload', formData);
      onScanComplete(result.data);
    } catch (error: any) {
      onScanComplete(null);
      toast.error(error?.message || 'Failed to scan', {
        description: JSON.stringify(error?.detail)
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
      <div className="border-2 border-dashed rounded-xl p-12 text-center hover:border-purple-400 transition-colors flex flex-col items-center gap-4">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
          <Upload className="w-8 h-8 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2">Upload your dependency file</h3>
          <p className="text-muted-foreground text-sm">Drag and drop or click to browse</p>
          <p className="text-xs text-muted-foreground mt-1">
            Supported:
            <strong>[package.json, requirements.txt, pom.xml, composer.json, Gemfile, go.mod]</strong>
          </p>
        </div>
        <Input
          id="file"
          type="file"
          accept=".json,.txt,.xml,.mod"
          required
          className="max-w-xs"
          {...register('file')}
        />
      </div>
      <div>
        <Button
          type="submit"
          size="lg"
          className="md:w-[200px] cursor-pointer w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader className="animate-spin" /> : <Search />}
          Start Scan
        </Button>
      </div>
    </form>
  );
};

export default FileUploadScan;
