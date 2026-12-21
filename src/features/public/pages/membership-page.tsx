import { Link } from '@tanstack/react-router';
import { Clock } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { PageBanner } from '@/features/public/components/page-banner';

export function MembershipPage() {
  return (
    <>
      <PageBanner
        title="Membership"
        subtitle="Join the Maharana Pratap Khel Gaon Society and access premium sports facilities."
      />

      <PageContainer width="narrow" className="text-center">
        <div className="rounded-2xl border border-dashed border-border bg-muted px-5 py-12 sm:px-8 sm:py-16">
          <Clock className="mx-auto size-12 text-primary" />
          <h2 className="mt-6 text-3xl font-bold tracking-wider text-foreground uppercase sm:text-4xl">
            Coming Soon
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Online membership registration is being prepared. For now, please
            visit the Khelgaon office or submit an enquiry for membership
            details.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button asChild>
              <Link to="/enquiry">Submit Enquiry</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </PageContainer>
    </>
  );
}
