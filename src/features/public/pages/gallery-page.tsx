import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { GALLERY_IMAGES } from '@/features/public/data/site-content';

export function GalleryPage() {
  return (
    <>
      <PageBanner
        title="Gallery"
        subtitle="Moments from sports events, training sessions, and facilities at MPKG Udaipur."
      />

      <PageContainer width="wide">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_IMAGES.map((image) => (
            <figure
              key={image.src}
              className="group overflow-hidden rounded-xl bg-muted shadow-sm"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <figcaption className="px-4 py-3 text-sm font-medium text-foreground">
                {image.alt}
              </figcaption>
            </figure>
          ))}
        </div>
      </PageContainer>
    </>
  );
}
