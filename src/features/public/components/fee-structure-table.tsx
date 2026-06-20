import type { FeeChartModel } from '@/features/public/utils/fee-structure';

type FeeStructureTableProps = {
  chart: FeeChartModel;
};

export function FeeStructureTable({ chart }: FeeStructureTableProps) {
  const { periods, showCategoryColumn, rows } = chart;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-neutral-900 text-white">
              <th className="border-r border-neutral-700 px-5 py-4 font-semibold">
                Sport
              </th>
              {showCategoryColumn ? (
                <th className="border-r border-neutral-700 px-5 py-4 font-semibold">
                  Category
                </th>
              ) : null}
              {periods.map((period, index) => (
                <th
                  key={period.periodId}
                  className={`px-5 py-4 text-center font-semibold ${
                    index < periods.length - 1
                      ? 'border-r border-neutral-700'
                      : ''
                  }`}
                >
                  <span className="block">{period.periodName}</span>
                  <span className="mt-1 block text-xs font-normal text-neutral-300">
                    {period.months} month{period.months === 1 ? '' : 's'}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className={`border-t border-border ${
                  row.isFirstInSportGroup ? 'bg-card' : 'bg-muted/80'
                }`}
              >
                {row.showSportCell ? (
                  <td
                    rowSpan={row.sportRowSpan}
                    className="border-r border-border bg-muted/80 px-5 py-4 align-top font-semibold text-foreground"
                  >
                    {row.sportsName}
                  </td>
                ) : null}

                {showCategoryColumn ? (
                  <td className="border-r border-border px-5 py-4 font-medium text-foreground">
                    {row.categoryLabel}
                  </td>
                ) : null}

                {periods.map((period, index) => (
                  <td
                    key={period.periodId}
                    className={`px-5 py-4 text-center text-foreground ${
                      index < periods.length - 1 ? 'border-r border-border' : ''
                    }`}
                  >
                    {row.amountsByPeriodId[period.periodId] ? (
                      <span className="font-medium text-foreground">
                        Rs {row.amountsByPeriodId[period.periodId]}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
