import { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { TableContainer } from './TableContainer';
import { Spinner } from './Spinner';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  headerClassName?: string;
  cellClassName?: string;
  render: (item: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (item: T) => string | number;
  emptyMessage?: string;
  loading?: boolean;
  /** Optionnel : contenu au-dessus du tableau (ex. barre d'actions) */
  toolbar?: ReactNode;
  tableClassName?: string;
  containerClassName?: string;
  /** Pour accessibilité */
  'aria-label'?: string;
}

const alignClass = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = 'Aucune donnée.',
  loading = false,
  toolbar,
  tableClassName,
  containerClassName,
  'aria-label': ariaLabel = 'Tableau de données',
}: DataTableProps<T>) {
  return (
    <TableContainer className={containerClassName} scrollable>
      {toolbar}
      <div className="relative">
        {loading && (
          <div
            className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 z-10 flex items-center justify-center rounded-b-lg"
            aria-busy="true"
          >
            <Spinner className="h-8 w-8 text-lime-600" />
          </div>
        )}
        <table
          className={cn(
            'w-full text-sm text-left text-gray-500 dark:text-gray-400',
            tableClassName
          )}
          aria-label={ariaLabel}
        >
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-6 py-3',
                    alignClass[col.align ?? 'left'],
                    col.headerClassName
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && !loading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map(item => (
                <tr
                  key={rowKey(item)}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  {columns.map(col => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-6 py-4',
                        alignClass[col.align ?? 'left'],
                        col.cellClassName
                      )}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </TableContainer>
  );
}
