import { ImagePlus, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { ContentImage } from '@/components/site-content/content-image';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { PickedImage } from '@/features/site-content-management/hooks/use-picked-image';
import type { SiteContentType } from '@/lib/api/site-content';

import { MEDIA_MAX_UPLOAD_BYTES } from '@/lib/api/media';

const MAX_IMAGE_SIZE_BYTES = MEDIA_MAX_UPLOAD_BYTES;
const MAX_IMAGE_SIZE_MB = MEDIA_MAX_UPLOAD_BYTES / (1024 * 1024);

type ImagePickerProps = {
  id: string;
  contentType: SiteContentType;
  pickedImage: PickedImage | null;
  /** Image link already saved or typed in the form, previewed when no photo is picked. */
  linkedImageUrl: string | null;
  onPick: (file: File | null) => void;
};

export function ImagePicker({
  id,
  contentType,
  pickedImage,
  linkedImageUrl,
  onPick,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const previewSrc = pickedImage?.previewUrl ?? linkedImageUrl;

  const openFileDialog = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Clear the input so choosing the same file again still fires a change.
    event.target.value = '';

    if (!file) {
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose an image file (JPG, PNG or WebP).');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError(`Photo must be ${MAX_IMAGE_SIZE_MB} MB or smaller.`);
      return;
    }

    setError(null);
    onPick(file);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Photo</Label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleChange}
      />

      {previewSrc ? (
        <div className="overflow-hidden rounded-xl border border-border">
          <ContentImage
            src={previewSrc}
            alt="Photo preview"
            type={contentType}
            className="mx-auto max-h-40 max-w-md w-full object-cover"
          />
          <div className="flex flex-wrap gap-2 border-t border-border bg-muted/40 p-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openFileDialog}
            >
              <ImagePlus className="size-3.5" />
              {pickedImage ? 'Change photo' : 'Choose a photo'}
            </Button>
            {pickedImage ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onPick(null)}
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
          onClick={openFileDialog}
          className="focus-visible:ring-ring flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-8 text-center transition hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
            <ImagePlus className="size-5" />
          </span>
          <span className="text-foreground text-sm font-semibold">
            Choose a photo
          </span>
          <span className="text-muted-foreground text-xs">
            JPG, PNG or WebP, up to {MAX_IMAGE_SIZE_MB} MB
          </span>
        </button>
      )}

      {error ? <p className="text-destructive text-sm">{error}</p> : null}

      {pickedImage ? (
        <p className="text-muted-foreground text-xs">
          <span className="font-semibold text-foreground">
            {pickedImage.file.name}
          </span>{' '}
          will upload when you save.
        </p>
      ) : null}
    </div>
  );
}
