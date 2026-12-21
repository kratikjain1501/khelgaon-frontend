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
} from '@/features/site-content-management/components/site-content-form-panel';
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
import { confirmDelete } from '@/lib/confirm';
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

  const handleSubmit = async (values: SiteContentFormValues) => {
    const isActive = Number(values.isActive);

    if (!editingItem) {
      await createMutation.mutateAsync({
        title: values.title,
        description: values.description,
        imageUrl: values.imageUrl || undefined,
        isActive,
      });
      return;
    }

    await updateMutation.mutateAsync({
      id: editingItem.contentId,
      payload: {
        title: values.title,
        description: values.description,
        imageUrl: values.imageUrl || null,
        isActive,
      },
    });
    setEditingItem(null);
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
          isSubmitting={createMutation.isPending || updateMutation.isPending}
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
