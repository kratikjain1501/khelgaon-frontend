import type { FeePeriod } from '@/lib/api/fee-periods';
import type { Fee } from '@/lib/api/fees';

export type FeeTableRow = {
  key: string;
  label: string;
  amountsByPeriodId: Record<number, string>;
};

export type SportFeeSection = {
  sportsId: number;
  sportsName: string;
  hasSubCategories: boolean;
  periods: FeePeriod[];
  rows: FeeTableRow[];
};

export type FeeChartRow = {
  key: string;
  sportsId: number;
  sportsName: string;
  categoryLabel: string;
  showSportCell: boolean;
  sportRowSpan: number;
  isFirstInSportGroup: boolean;
  amountsByPeriodId: Record<number, string>;
};

export type FeeChartModel = {
  periods: FeePeriod[];
  showCategoryColumn: boolean;
  rows: FeeChartRow[];
};

function formatAmount(amount: string) {
  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

export function buildSportFeeSections(
  fees: Fee[],
  periods: FeePeriod[],
): SportFeeSection[] {
  const feesBySport = new Map<number, Fee[]>();

  for (const fee of fees) {
    const existing = feesBySport.get(fee.sportsId) ?? [];
    existing.push(fee);
    feesBySport.set(fee.sportsId, existing);
  }

  const sections: SportFeeSection[] = [];

  for (const [sportsId, sportFees] of feesBySport) {
    const sportsName = sportFees[0]?.sportsName ?? 'Sport';
    const hasSubCategories = sportFees.some((fee) => fee.categoryId !== null);

    const sportPeriodIds = new Set(sportFees.map((fee) => fee.periodId));
    const sportPeriods = periods
      .filter((period) => sportPeriodIds.has(period.periodId))
      .sort((a, b) => a.months - b.months);

    const rowMap = new Map<string, FeeTableRow>();

    for (const fee of sportFees) {
      const rowKey =
        fee.categoryId === null ? 'general' : `category-${fee.categoryId}`;
      const label =
        fee.categoryId === null
          ? hasSubCategories
            ? 'General'
            : sportsName
          : (fee.categoryName ?? 'Sub-Category');

      const existingRow = rowMap.get(rowKey) ?? {
        key: rowKey,
        label,
        amountsByPeriodId: {},
      };

      existingRow.amountsByPeriodId[fee.periodId] = formatAmount(fee.amount);
      rowMap.set(rowKey, existingRow);
    }

    const rows = Array.from(rowMap.values()).sort((a, b) => {
      if (a.key === 'general') {
        return 1;
      }

      if (b.key === 'general') {
        return -1;
      }

      return a.label.localeCompare(b.label);
    });

    sections.push({
      sportsId,
      sportsName,
      hasSubCategories,
      periods: sportPeriods,
      rows,
    });
  }

  return sections.sort((a, b) => a.sportsName.localeCompare(b.sportsName));
}

export function buildFeeChartModel(sections: SportFeeSection[]): FeeChartModel {
  const showCategoryColumn = sections.some((section) => section.hasSubCategories);

  const periodMap = new Map<number, FeePeriod>();
  for (const section of sections) {
    for (const period of section.periods) {
      periodMap.set(period.periodId, period);
    }
  }

  const periods = Array.from(periodMap.values()).sort(
    (a, b) => a.months - b.months,
  );

  const rows: FeeChartRow[] = [];

  for (const section of sections) {
    section.rows.forEach((row, index) => {
      rows.push({
        key: `${section.sportsId}-${row.key}`,
        sportsId: section.sportsId,
        sportsName: section.sportsName,
        categoryLabel: section.hasSubCategories
          ? row.label
          : '—',
        showSportCell: index === 0,
        sportRowSpan: section.rows.length,
        isFirstInSportGroup: index === 0,
        amountsByPeriodId: row.amountsByPeriodId,
      });
    });
  }

  return {
    periods,
    showCategoryColumn,
    rows,
  };
}
