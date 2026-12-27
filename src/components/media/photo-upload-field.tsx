import { ImagePlus, Loader2, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  assertImageFileSize,
  assertImageMimeType,
  MEDIA_MAX_UPLOAD_BYTES,
} from '@/lib/api/media';
import { cn } from '@/lib/utils';

const MAX_MB = MEDIA_MAX_UPLOAD_BYTES / (1024 * 1024);

type PhotoUploadFieldProps = {
  id: string;
  label?: string;
  /** Saved Cloudinary URL to preview when no local file is chosen. */
  remotePreviewUrl?: string | null;
  disabled?: boolean;
  isUploading?: boolean;
  className?: string;
  onClearRemote?: () => void;
  onFileSelected: (file: File) => void | Promise<void>;
};

export function PhotoUploadField({
  id,
  label = 'Photo',
  remotePreviewUrl,
  disabled,
  isUploading,
  className,
  onClearRemote,
  onFileSelected,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewSrc = localPreview ?? remotePreviewUrl?.trim() ?? null;

  const openFileDialog = () => {
    if (!disabled && !isUploading) {
      inputRef.current?.click();
    }
  };

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    try {
      assertImageMimeType(file);
      assertImageFileSize(file);
      setError(null);
      const objectUrl = URL.createObjectURL(file);
      setLocalPreview(objectUrl);
      await onFileSelected(file);
    } catch (caught) {
      setLocalPreview(null);
      setError(
        caught instanceof Error ? caught.message : 'Unable to use this photo',
      );
    }
  };

  const clearLocal = () => {
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }
    setLocalPreview(null);
    setError(null);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={disabled || isUploading}
        onChange={(event) => void handleChange(event)}
      />

      {previewSrc ? (
        <div className="overflow-hidden rounded-xl border border-border">
          <img
            src={previewSrc}
            alt=""
            className="mx-auto max-h-36 max-w-[220px] rounded-lg object-cover"
          />
          <div className="flex flex-wrap gap-2 border-t border-border bg-muted/40 p-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled || isUploading}
              onClick={openFileDialog}
            >
              {isUploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ImagePlus className="size-3.5" />
              )}
              Change photo
            </Button>
            {localPreview ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUploading}
                onClick={clearLocal}
              >
                <X className="size-3.5" />
                Remove
              </Button>
            ) : remotePreviewUrl && onClearRemote ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUploading}
                onClick={onClearRemote}
              >
                <X className="size-3.5" />
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || isUploading}
          onClick={openFileDialog}
          className="focus-visible:ring-ring flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-8 text-center transition hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
        >
          <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
          </span>
          <span className="text-foreground text-sm font-semibold">
            {isUploading ? 'Uploading…' : 'Choose a photo'}
          </span>
          <span className="text-muted-foreground text-xs">
            JPG, PNG or WebP, up to {MAX_MB} MB
          </span>
        </button>
      )}

      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}