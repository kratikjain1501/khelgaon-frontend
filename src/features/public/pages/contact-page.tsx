import { Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { CONTACT_INFO } from '@/features/public/data/navigation';
import { getPublicCoaches } from '@/lib/api/public-contact';

export function ContactPage() {
  const { data: coaches = [], isLoading: coachesLoading } = useQuery({
    queryKey: ['public-coaches'],
    queryFn: getPublicCoaches,
  });

  return (
    <>
      <PageBanner
        title="Contact"
        subtitle="Get in touch with Maharana Pratap Khelgaon Society."
      />

      <PageContainer width="wide" className="space-y-12">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Contact Info</h2>
            <p className="mt-2 text-muted-foreground">
              Maharana Pratap Khelgaon Society, Udaipur.
            </p>

            <ul className="mt-8 space-y-6">
              <li className="flex gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full icon-surface-primary">
                  <MapPin className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Location</p>
                  <p className="mt-1 text-muted-foreground">
                    {CONTACT_INFO.address}
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full icon-surface-primary">
                  <Phone className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Phone</p>
                  <p className="mt-1 text-muted-foreground">
                    <a
                      href={`tel:${CONTACT_INFO.phone}`}
                      className="hover:text-primary"
                    >
                      {CONTACT_INFO.phone}
                    </a>
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full icon-surface-primary">
                  <Mail className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Email</p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="mt-1 text-muted-foreground hover:text-primary"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </li>
            </ul>
          </div>

          <div className="overflow-hidden rounded-xl border border-border shadow-sm">
            <iframe
              title="Maharana Pratap Khelgaon Udaipur location"
              src="https://maps.google.com/maps?q=Chitrakoot+Nagar+Udaipur+Rajasthan&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="h-[400px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <section>
          <SectionHeader
            title="Our coaches"
            subtitle="Reach out to the coach for your sport."
          />

          {coachesLoading ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-2xl border border-border bg-muted"
                />
              ))}
            </div>
          ) : coaches.length > 0 ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coaches.map((coach) => (
                <li
                  key={`${coach.name}-${coach.mobileNo}-${coach.sportsName}`}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-full">
                      <UserRound className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-foreground truncate text-base font-bold">
                        {coach.name}
                      </p>
                      <p className="text-primary mt-0.5 text-sm font-semibold">
                        {coach.sportsName}
                      </p>
                      <a
                        href={`tel:${coach.mobileNo}`}
                        className="text-muted-foreground mt-3 inline-flex items-center gap-1.5 text-sm font-medium hover:text-primary"
                      >
                        <Phone className="size-3.5" />
                        {coach.mobileNo}
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground mt-4 text-sm">
              Coach contacts will appear here once added in user management.
            </p>
          )}
        </section>
      </PageContainer>
    </>
  );
}

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
    </div>
  );
}