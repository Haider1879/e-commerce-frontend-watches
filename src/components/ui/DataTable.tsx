import type { ReactNode } from 'react';
import { Spinner } from './Spinner';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  header: string;
  accessor: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyExtractor: (row: T) => string | number;
  isLoading?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
  actions?: (row: T) => ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  isLoading,
  emptyTitle = 'Nothing here yet',
  emptySubtitle,
  actions,
}: DataTableProps<T>) {
  if (isLoading) return <Spinner />;
  if (rows.length === 0) return <EmptyState title={emptyTitle} subtitle={emptySubtitle} />;

  return (
    <div className="overflow-x-auto rounded-sm border border-ink/10">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink/10 bg-ink/[0.03] text-left">
            {columns.map((col) => (
              <th key={col.header} className="whitespace-nowrap px-4 py-3 font-medium text-ink/60">
                {col.header}
              </th>
            ))}
            {actions && <th className="px-4 py-3 text-right font-medium text-ink/60">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={keyExtractor(row)} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
              {columns.map((col) => (
                <td key={col.header} className={`whitespace-nowrap px-4 py-3 ${col.className ?? ''}`}>
                  {col.accessor(row)}
                </td>
              ))}
              {actions && <td className="whitespace-nowrap px-4 py-3 text-right">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
