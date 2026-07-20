'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

type SortableId = string | number;

interface SortableListProps<T> {
  items: T[];
  getId: (item: T) => SortableId;
  onChangeOrder: (items: T[]) => Promise<void> | void;
  renderContent: (items: T[]) => React.ReactNode;
}

export default function SortableList<T>({
  items,
  getId,
  onChangeOrder,
  renderContent,
}: SortableListProps<T>) {
  const [localItems, setLocalItems] = useState<T[]>(items);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  useEffect(() => {
    setLocalItems(items);
  }, [items]);

  const ids = useMemo(
    () => localItems.map((item) => getId(item)),
    [localItems, getId]
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = localItems.findIndex((item) => getId(item) === active.id);
    const newIndex = localItems.findIndex((item) => getId(item) === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const novaLista = arrayMove(localItems, oldIndex, newIndex);

    setLocalItems(novaLista);

    try {
      await onChangeOrder(novaLista);
    } catch (error) {
      console.error(error);
      setLocalItems(items);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {renderContent(localItems)}
      </SortableContext>
    </DndContext>
  );
}