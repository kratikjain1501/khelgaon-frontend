import { Link } from '@tanstack/react-router';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin-page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  SiteContentFormPanel,
  type SiteContentFormValues,
  type SiteContentMediaFiles,
} from '@/features/site-content-management/components/site-content-form-panel';
import { uploadAdminMedia } from '@/lib/api/media';
import { SiteContentList } from '@/features/site-content-management/components/site-content-list';
import {
  useCreateSiteContent,
  useDeleteSiteContent,
  useManagedSiteContent,
  useUpdateSiteContent,
} from '@/features/site-content-management/hooks/use-site-content';
import { SITE_CONTENT_CONFIG } from '@/features/site-content-management/site-content-config';
import type {
  ManagedSiteContentItem,
  SiteContentType,
} from '@/lib/api/site-content';
import { ApiError } from '@/lib/api/client';
import { confirmDelete } from '@/lib/confirm';
import { notifyError } from '@/lib/toast';
import { scrollToCrudForm } from '@/lib/crud-form';
import { uiConfig } from '@/styles/ui-config';

type SiteContentManagementPageProps = {
  contentType: SiteContentType;
};

function SiteContentManagementPage({
  contentType,
}: SiteContentManagementPageProps) {
  const config = SITE_CONTENT_CONFIG[contentType];
  const itemLabel = config.itemLabel.toLowerCase();

  const { data: items, isLoading, isError, error } =
    useManagedSiteContent(contentType);
  const createMutation = useCreateSiteContent(contentType);
  const updateMutation = useUpdateSiteContent(contentType);
  const deleteMutation = useDeleteSiteContent(contentType);

  const [editingItem, setEditingItem] =
    useState<ManagedSiteContentItem | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<number | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const resolveImagePayload = async (
    values: SiteContentFormValues,
    media: SiteContentMediaFiles,
  ) => {
    const uploadPurpose =
      contentType === 'achievement' ? 'achievement' : 'gallery';

    let imageUrl = values.imageUrl.trim() || undefined;

    if (media.coverFile) {
      const uploaded = await uploadAdminMedia(media.coverFile, uploadPurpose);
      imageUrl = uploaded.url;
    }

    const uploadedExtras = await Promise.all(
      media.newExtraFiles.map((file) =>
        uploadAdminMedia(file, uploadPurpose),
      ),
    );
    const additionalImageUrls = [
      ...media.keptAdditionalUrls,
      ...uploadedExtras.map((row) => row.url),
    ];

    return { imageUrl, additionalImageUrls };
  };

  const buildMetadataPayload = (values: SiteContentFormValues) => {
    const sportsId = values.sportsId?.trim()
      ? Number(values.sportsId)
      : undefined;

    const base = sportsId ? { sportsId } : {};

    if (contentType !== 'achievement') {
      return base;
    }

    return {
      ...base,
      achievementCategory: values.achievementCategory?.trim() || undefined,
      achievementLevel: values.achievementLevel?.trim() || undefined,
      tournamentName: values.tournamentName?.trim() || undefined,
    };
  };

  const handleSubmit = async (
    values: SiteContentFormValues,
    media: SiteContentMediaFiles,
  ) => {
    const isActive = Number(values.isActive);
    const metadata = buildMetadataPayload(values);

    setIsUploadingMedia(true);
    try {
      const { imageUrl, additionalImageUrls } = await resolveImagePayload(
        values,
        media,
      );

      if (!editingItem) {
        await createMutation.mutateAsync({
          title: values.title,
          description: values.description,
          imageUrl,
          ...(additionalImageUrls.length > 0 ? { additionalImageUrls } : {}),
          ...metadata,
          isActive,
        });
        return;
      }

      await updateMutation.mutateAsync({
        id: editingItem.contentId,
        payload: {
          title: values.title,
          description: values.description,
          imageUrl: imageUrl ?? null,
          additionalImageUrls,
          sportsId: values.sportsId?.trim()
            ? Number(values.sportsId)
            : null,
          ...(contentType === 'achievement'
            ? {
                achievementCategory:
                  values.achievementCategory?.trim() || null,
                achievementLevel: values.achievementLevel?.trim() || null,
                tournamentName: values.tournamentName?.trim() || null,
              }
            : {}),
          isActive,
        },
      });
      setEditingItem(null);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Photo upload or save failed.';
      notifyError(message);
      throw error;
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleEdit = (item: ManagedSiteContentItem) => {
    setEditingItem(item);
    scrollToCrudForm();
  };

  const handleDelete = async (item: ManagedSiteContentItem) => {
    const confirmed = await confirmDelete({
      itemName: item.title,
      entityLabel: itemLabel,
      description: `"${item.title}" will be removed from the website. This cannot be undone.`,
    });

    if (!confirmed) {
      return;
    }

    setDeletingItemId(item.contentId);

    try {
      await deleteMutation.mutateAsync(item.contentId);

      if (editingItem?.contentId === item.contentId) {
        setEditingItem(null);
      }
    } catch {
      // The mutation already showed the error toast.
    } finally {
      setDeletingItemId(null);
    }
  };

  return (
    <div className={uiConfig.admin.page}>
      <AdminPageHeader
        title={config.pageTitle}
        description={config.pageDescription}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to={config.publicPath}>
              <ExternalLink className="size-3.5" />
              View on website
            </Link>
          </Button>
        }
      />

      <div className={uiConfig.admin.crudGrid}>
        <SiteContentFormPanel
          key={editingItem?.contentId ?? 'new'}
          contentType={contentType}
          editingItem={editingItem}
          isSubmitting={
            isUploadingMedia ||
            createMutation.isPending ||
            updateMutation.isPending
          }
          onSubmit={handleSubmit}
          onCancelEdit={() => setEditingItem(null)}
        />

        <Card className="min-w-0 self-start">
          <CardHeader>
            <CardTitle>{config.listTitle}</CardTitle>
            <CardDescription>{config.listDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error
                  ? error.message
                  : `Failed to load ${config.pageTitle.toLowerCase()}`}
              </p>
            ) : null}

            {items?.length ? (
              <SiteContentList
                items={items}
                editingItemId={editingItem?.contentId ?? null}
                deletingItemId={deletingItemId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && items?.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {config.emptyMessage}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AchievementsManagementPage() {
  return <SiteContentManagementPage contentType="achievement" />;
}

export function GalleryManagementPage() {
  return <SiteContentManagementPage contentType="activity" />;
}
