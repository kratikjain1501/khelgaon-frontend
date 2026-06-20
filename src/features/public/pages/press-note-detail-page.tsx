import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { getNewsById } from '@/features/public/data/news';
import { uiConfig } from '@/styles/ui-config';

export function PressNoteDetailPage() {
  const { newsId } = useParams({ from: '/public/press-note/$newsId' });
  const article = getNewsById(newsId);

  if (!article) {
    return (
      <>
        <PageBanner title="News Not Found" subtitle="This article may have been moved or removed." />
        <PageContainer width="prose">
          <Link
            to="/press-note"
            className="text-primary inline-flex items-center gap-2 text-sm font-semibold hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to all news
          </Link>
        </PageContainer>
      </>
    );
  }

  return (
    <>
      <PageBanner title={article.title} subtitle={article.shortDescription} />

      <PageContainer width="prose">
        <Link
          to="/press-note"
          className="text-primary mb-6 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to all news
        </Link>

        <article className={uiConfig.surfaces.card + ' overflow-hidden p-0'}>
          <div className="aspect-[21/9] overflow-hidden bg-muted">
            <img
              src={article.image}
              alt={article.imageAlt}
              className="size-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-8">
            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="text-primary size-4" />
                {article.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="text-primary size-4" />
                {article.category}
              </span>
            </div>

            <h1 className="text-foreground mt-4 text-2xl font-bold leading-tight sm:text-3xl">
              {article.title}
            </h1>

            <p className="text-muted-foreground mt-3 text-base font-medium leading-relaxed">
              {article.shortDescription}
            </p>

            <div className="mt-8 space-y-5 border-t border-border pt-8">
              {article.description.map((paragraph) => (
                <p key={paragraph.slice(0, 48)} className="text-foreground leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </article>
      </PageContainer>
    </>
  );
}
