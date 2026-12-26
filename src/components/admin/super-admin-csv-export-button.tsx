import { Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ApiError, apiDownload } from '@/lib/api/client';

type SuperAdminExcelExportButtonProps = {
  path: string;
  fallbackFilename: string;
  disabled?: boolean;
};

export function SuperAdminExcelExportButton({
  path,
  fallbackFilename,
  disabled = false,
}: SuperAdminExcelExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setError(null);
    setIsExporting(true);

    try {
      await apiDownload(path, fallbackFilename);
    } catch (exportError) {
      const message =
        exportError instanceof ApiError
          ? exportError.message
          : exportError instanceof Error
            ? exportError.message
            : 'Export failed. Please try again.';
      setError(message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-1 sm:items-end">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isExporting}
        onClick={handleExport}
      >
        <Download className="size-4" />
        {isExporting ? 'Exporting…' : 'Export Excel'}
      </Button>
      {error ? (
        <p className="text-destructive max-w-xs text-right text-xs">{error}</p>
      ) : null}
    </div>
  );
}

/** @deprecated Use SuperAdminExcelExportButton */
export const SuperAdminCsvExportButton = SuperAdminExcelExportButton;