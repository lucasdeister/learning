import { useMemo, useState } from "react";

export type SortDirection = 'asc' | 'desc' | null;

export function useOrdenacao<T extends Record<string, any>>(
  items: T[],
  columnMap: Record<string, keyof T>,
  initialColumn?: keyof T
) {
  const [sortColumn, setSortColumn] = useState<keyof T | null>(
    initialColumn ?? null
  );
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedItems = useMemo(() => {
    if (!sortColumn || !sortDirection) return items;

    return [...items].sort((a, b) => {
      let aValue = a[sortColumn];
      let bValue = b[sortColumn];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [items, sortColumn, sortDirection]);

  const handleSort = (columnLabel: string) => {
    const key = columnMap[columnLabel.toLowerCase()];
    if (!key) return;

    if (sortColumn === key) {
      setSortDirection(prev =>
        prev === 'asc' ? 'desc' : 'asc'
      );
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  return {
    sortedItems,
    sortColumn,
    sortDirection,
    handleSort,
  };
}
