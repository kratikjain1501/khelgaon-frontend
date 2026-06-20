import { Mail, MapPin, Phone } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { CONTACT_INFO } from '@/features/public/data/navigation';

export function ContactPage() {
  return (
    <>
      <PageBanner
        title="Contact"
        subtitle="Get in touch with Maharana Pratap Khel Gaon Society."
      />

      <PageContainer width="wide">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Contact Info</h2>
            <p className="mt-2 text-muted-foreground">
              Maharana Pratap Khel Gaon Society.
            </p>

            <ul className="mt-8 space-y-6">
              <li className="flex gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center icon-surface-primary rounded-full">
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
                <div className="flex size-12 shrink-0 items-center justify-center icon-surface-primary rounded-full">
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
                    ,{' '}
                    <a
                      href={`tel:${CONTACT_INFO.phoneSecondary}`}
                      className="hover:text-primary"
                    >
                      {CONTACT_INFO.phoneSecondary}
                    </a>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Member Secretary — {CONTACT_INFO.memberSecretary}
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center icon-surface-primary rounded-full">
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
              title="MPKG Udaipur Location"
              src="https://maps.google.com/maps?q=Chitrakoot+Nagar+Udaipur+Rajasthan&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="h-[400px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </PageContainer>
    </>
  );
}
