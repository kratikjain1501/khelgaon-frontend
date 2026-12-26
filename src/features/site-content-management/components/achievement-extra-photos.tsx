import { ImagePlus, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { SiteContentType } from '@/lib/api/site-content';
import {
  assertImageFileSize,
  assertImageMimeType,
  MEDIA_MAX_UPLOAD_BYTES,
} from '@/lib/api/media';

const MAX_KB = Math.round(MEDIA_MAX_UPLOAD_BYTES / 1024);

type AchievementExtraPhotosProps = {
  contentType: SiteContentType;
  keptUrls: string[];
  extraFiles: File[];
  onKeptUrlsChange: (urls: string[]) => void;
  onExtraFilesChange: (files: File[]) => void;
};

export function AchievementExtraPhotos({
  contentType,
  keptUrls,
  extraFiles,
  onKeptUrlsChange,
  onExtraFilesChange,
}: AchievementExtraPhotosProps) {
  const extraLabel =
    contentType === 'achievement'
      ? 'More achievement photos (optional)'
      : 'More gallery photos (optional)';
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (!files.length) {
      return;
    }

    try {
      for (const file of files) {
        assertImageMimeType(file);
        assertImageFileSize(file);
      }
      setError(null);
      onExtraFilesChange([...extraFiles, ...files]);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to add photos',
      );
    }
  };

  return (
    <div className="space-y-2">
      <Label>{extraLabel}</Label>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={handlePick}
      />
      <p className="text-muted-foreground text-xs">
        Add extra photos shown in the detail view. Cover photo is above. Max{' '}
        {MAX_KB} KB each.
      </p>

      {keptUrls.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {keptUrls.map((url) => (
            <li
              key={url}
              className="flex items-center gap-2 overflow-hidden rounded-lg border border-border p-2"
            >
              <img
                src={url}
                alt=""
                className="size-14 shrink-0 rounded object-cover"
              />
              <span className="text-muted-foreground min-w-0 flex-1 truncate text-xs">
                Saved photo
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="px-2"
                aria-label="Remove saved photo"
                onClick={() =>
                  onKeptUrlsChange(keptUrls.filter((candidate) => candidate !== url))
                }
              >
                <X className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {extraFiles.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {extraFiles.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-2"
            >
              <span className="text-foreground min-w-0 flex-1 truncate text-xs font-medium">
                {file.name}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="px-2"
                aria-label="Remove"
                onClick={() =>
                  onExtraFilesChange(
                    extraFiles.filter((_, fileIndex) => fileIndex !== index),
                  )
                }
              >
                <X className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="size-3.5" />
        Add photos
      </Button>

      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}