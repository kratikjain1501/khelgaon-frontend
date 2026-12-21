import { useMemo } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { FeeStructureTable } from '@/features/public/components/fee-structure-table';
import { usePublicFeeStructure } from '@/features/public/hooks/use-public-data';
import { SWIMMING_TIMINGS } from '@/features/public/data/site-content';
import {
  buildFeeChartModel,
  buildSportFeeSections,
} from '@/features/public/utils/fee-structure';

export function FeeStructurePage() {
  const { data, isLoading, isError } = usePublicFeeStructure();

  const chart = useMemo(() => {
    if (!data) {
      return null;
    }

    const sections = buildSportFeeSections(data.fees, data.periods);
    return buildFeeChartModel(sections);
  }, [data]);

  const hasSwimming = chart?.rows.some((row) =>
    row.sportsName.toLowerCase().includes('swim'),
  );

  return (
    <>
      <PageBanner
        title="Fee Structure"
        subtitle="Current fee charts by sport and billing period. Contact us for admission and form fees."
      />

      <PageContainer width="wide">
        {isLoading ? (
          <p className="text-center text-sm text-muted-foreground">
            Loading fee structure...
          </p>
        ) : null}

        {isError ? (
          <p className="text-center text-sm text-destructive">
            Unable to load fee structure right now. Please try again later.
          </p>
        ) : null}

        {!isLoading && !isError && (!chart || chart.rows.length === 0) ? (
          <p className="rounded-xl border border-border bg-muted p-5 text-center text-muted-foreground sm:p-8">
            Fee details will be published here soon. Please contact the office
            or submit an enquiry for the latest rates.
          </p>
        ) : null}

        {chart && chart.rows.length > 0 ? (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                Fee Chart
              </h2>
              <p className="mt-2 text-muted-foreground">
                {chart.showCategoryColumn
                  ? 'Sports with sub-categories are grouped by sport name with category rows below.'
                  : 'All fees listed by sport and billing period.'}
              </p>
            </div>

            <FeeStructureTable chart={chart} />
          </div>
        ) : null}

        {hasSwimming ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">
              * Additional training fees may apply at admission. Valid for the
              current swimming session unless stated otherwise at the office.
            </p>

            <div className="mt-16 grid gap-8 lg:grid-cols-2">
              <TimingBlock
                title="Morning Timings"
                slots={SWIMMING_TIMINGS.morning}
              />
              <TimingBlock
                title="Evening Timings"
                slots={SWIMMING_TIMINGS.evening}
              />
            </div>

            <div className="mt-12 rounded-xl bg-muted p-5 sm:p-8">
              <h3 className="text-xl font-bold text-foreground">
                Pool Rules
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-foreground">
                <li>
                  • Entry to the pool will be given only after registration and
                  fee deposit.
                </li>
                <li>
                  • Do not enter the pool without permission from coach and
                  lifeguard.
                </li>
                <li>• Pool fee is payable from date to date of the month.</li>
                <li>• Entry without swimming costume will not be permitted.</li>
                <li>
                  • Entry may be cancelled without fee refund for indiscipline.
                </li>
                <li>
                  • Pool remains closed on second Saturday, every Sunday, and
                  all government holidays.
                </li>
              </ul>
            </div>
          </>
        ) : null}

        <div className="mt-12 rounded-xl surface-highlight border p-5 sm:p-8">
          <h3 className="text-xl font-bold text-foreground">
            Admission &amp; Form Fees
          </h3>
          <p className="mt-3 text-foreground">
            Form fees and one-time admission charges may apply separately. For
            the latest admission details, visit the office or submit an enquiry
            through our website.
          </p>
        </div>
      </PageContainer>
    </>
  );
}

function TimingBlock({
  title,
  slots,
}: {
  title: string;
  slots: readonly string[];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
      <ul className="mt-4 space-y-2">
        {slots.map((slot) => (
          <li
            key={slot}
            className="rounded-md bg-muted px-4 py-2 text-sm font-medium text-foreground"
          >
            {slot}
          </li>
        ))}
      </ul>
    </div>
  );
}
