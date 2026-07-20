'use client';

import { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FaGripVertical } from 'react-icons/fa';

interface SortableTableRowProps {
  id: string | number;
  children: ReactNode;
}

function SortableTableRow({ id, children }: SortableTableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`odd:bg-white even:bg-gray-100 border-b border-gray-300 hover:bg-gray-200 h-12 ${isDragging ? 'opacity-50' : ''}`}
    >
      {/* Handle de drag */}
      <td className="w-[20%]">
        <button
          type="button"
          className="cursor-grab "
          {...attributes}
          {...listeners}>
          <FaGripVertical />
        </button>
      </td>

      {children}
    </tr>
  );
}

export default SortableTableRow;