import type { ReactNode } from 'react';
import { GlassCard, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface Props<T> {
  rows: T[] | null;
  loading: boolean;
  error?: unknown;
  onRetry?: () => void;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  empty?: string;
}

export function DataTable<T>({ rows, loading, error, onRetry, columns, rowKey, empty = 'Chưa có dữ liệu' }: Props<T>) {
  if (error) return <ErrorNote onRetry={onRetry} />;
  if (loading) return <Skeleton className="h-64" />;
  return (
    <GlassCard padded={false} className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/15 text-xs uppercase tracking-wide text-brand-200">
            {columns.map((c) => <th key={c.header} scope="col" className={`px-4 py-3 font-semibold ${c.className ?? ''}`}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows?.length ? rows.map((r) => (
            <tr key={rowKey(r)} className="border-b border-white/10 last:border-0 hover:bg-white/5">
              {columns.map((c) => <td key={c.header} className={`px-4 py-3 align-middle ${c.className ?? ''}`}>{c.cell(r)}</td>)}
            </tr>
          )) : <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-brand-100/70">{empty}</td></tr>}
        </tbody>
      </table>
    </GlassCard>
  );
}

export const selectClass = 'rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-brand-300 [&>option]:text-ink-900';
