import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AchievementExtraPhotos } from '@/features/site-content-management/components/achievement-extra-photos';
import { ImagePicker } from '@/features/site-content-management/components/image-picker';
import { usePickedImage } from '@/features/site-content-management/hooks/use-picked-image';
import { SITE_CONTENT_CONFIG } from '@/features/site-content-management/site-content-config';
import type {
  ManagedSiteContentItem,
  SiteContentType,
} from '@/lib/api/site-content';
import {
  contentDescriptionField,
  contentTitleField,
  IMAGE_URL_REGEX,
  imageUrlField,
  isActiveField,
  VALIDATION,
} from '@/lib/validation/crud-validation';
import { notifyError } from '@/lib/toast';
import { ApiError } from '@/lib/api/client';

const siteContentFormSchema = z.object({
  title: contentTitleField,
  description: contentDescriptionField,
  imageUrl: imageUrlField,
  isActive: isActiveField,
});

export type SiteContentFormValues = z.infer<typeof siteContentFormSchema>;

export type SiteContentMediaFiles = {
  coverFile: File | null;
  keptAdditionalUrls: string[];
  newExtraFiles: File[];
};

const EMPTY_VALUES: SiteContentFormValues = {
  title: '',
  description: '',
  imageUrl: '',
  isActive: '1',
};

function toFormValues(
  item: ManagedSiteContentItem | null,
): SiteContentFormValues {
  if (!item) {
    return EMPTY_VALUES;
  }

  return {
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? '',
    isActive: item.isActive === 1 ? '1' : '0',
  };
}

type SiteContentFormPanelProps = {
  contentType: SiteContentType;
  editingItem: ManagedSiteContentItem | null;
  isSubmitting: boolean;
  onSubmit: (
    values: SiteContentFormValues,
    media: SiteContentMediaFiles,
  ) => Promise<void>;
  onCancelEdit: () => void;
};

/**
 * Add/edit form for an achievement or gallery activity.
 * Render it with a `key` tied to the edited item so it starts fresh for each one.
 */
export function SiteContentFormPanel({
  contentType,
  editingItem,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: SiteContentFormPanelProps) {
  const config = SITE_CONTENT_CONFIG[contentType];
  const itemLabel = config.itemLabel.toLowerCase();
  const isEditMode = editingItem !== null;
  const { pickedImage, pickImage } = usePickedImage();
  const [keptAdditionalUrls, setKeptAdditionalUrls] = useState<string[]>([]);
  const [newExtraFiles, setNewExtraFiles] = useState<File[]>([]);

  useEffect(() => {
    setKeptAdditionalUrls(editingItem?.additionalImageUrls ?? []);
    setNewExtraFiles([]);
    pickImage(null);
  }, [editingItem?.contentId]);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SiteContentFormValues>({
    resolver: zodResolver(siteContentFormSchema),
    defaultValues: toFormValues(editingItem),
  });

  const [description, imageUrl] = useWatch({
    control,
    name: ['description', 'imageUrl'],
  });
  const trimmedImageUrl = imageUrl.trim();
  const linkedImageUrl = IMAGE_URL_REGEX.test(trimmedImageUrl)
    ? trimmedImageUrl
    : null;

  const submit = handleSubmit(async (values) => {
    const hasCover =
      Boolean(pickedImage?.file) ||
      IMAGE_URL_REGEX.test(values.imageUrl.trim());

    if (!hasCover) {
      notifyError(
        'Please choose a cover photo (upload file or paste an image link).',
      );
      return;
    }

    try {
      await onSubmit(values, {
        coverFile: pickedImage?.file ?? null,
        keptAdditionalUrls,
        newExtraFiles,
      });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Unable to save. Please try again.';
      notifyError(message);
      return;
    }

    if (!isEditMode) {
      reset(EMPTY_VALUES);
      pickImage(null);
      setKeptAdditionalUrls([]);
      setNewExtraFiles([]);
    }
  });

  return (
    <Card id="crud-form-panel" className="self-start">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Plus className="size-5" />
          )}
          {isEditMode ? `Edit ${config.itemLabel}` : `Add ${config.itemLabel}`}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? `Update the title, description, photo or visibility of this ${itemLabel}.`
            : `Add a new ${itemLabel} with a title, description and photo.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={submit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="content-title">Title</Label>
            <Input
              id="content-title"
              placeholder={config.titlePlaceholder}
              maxLength={VALIDATION.CONTENT_TITLE.MAX}
              aria-invalid={errors.title ? true : undefined}
              {...register('title')}
            />
            {errors.title ? (
              <p className="text-destructive text-sm">{errors.title.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <Label htmlFor="content-description">Description</Label>
              <span className="text-muted-foreground text-xs tabular-nums">
                {description.length}/{VALIDATION.CONTENT_DESCRIPTION.MAX}
              </span>
            </div>
            <Textarea
              id="content-description"
              rows={5}
              placeholder={config.descriptionPlaceholder}
              maxLength={VALIDATION.CONTENT_DESCRIPTION.MAX}
              aria-invalid={errors.description ? true : undefined}
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-destructive text-sm">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <ImagePicker
            id="content-photo"
            contentType={contentType}
            pickedImage={pickedImage}
            linkedImageUrl={linkedImageUrl}
            onPick={pickImage}
          />

          {contentType === 'achievement' ? (
            <AchievementExtraPhotos
              keptUrls={keptAdditionalUrls}
              extraFiles={newExtraFiles}
              onKeptUrlsChange={setKeptAdditionalUrls}
              onExtraFilesChange={setNewExtraFiles}
            />
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="content-image-url">Image link (optional)</Label>
            <Input
              id="content-image-url"
              type="url"
              inputMode="url"
              placeholder="https://example.com/photo.jpg"
              maxLength={VALIDATION.IMAGE_URL.MAX}
              aria-invalid={errors.imageUrl ? true : undefined}
              {...register('imageUrl')}
            />
            {errors.imageUrl ? (
              <p className="text-destructive text-sm">
                {errors.imageUrl.message}
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">
                A public link to the photo. Without a link, the website shows a
                placeholder picture.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content-status">Visibility</Label>
            <select
              id="content-status"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('isActive')}
            >
              <option value="1">Show on website</option>
              <option value="0">Hidden</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes'
                  : `Add ${config.itemLabel}`}
            </Button>

            {isEditMode ? (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
