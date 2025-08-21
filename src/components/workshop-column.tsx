
"use client";

import type { DroppableProvided } from '@hello-pangea/dnd';
import { Draggable } from '@hello-pangea/dnd';
import type { Column, Mechanic, Team } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MechanicCard } from './mechanic-card';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';

type WorkshopColumnProps = {
  column: Column;
  mechanics: Mechanic[];
  teams: Record<string, Team>;
  provided: DroppableProvided;
  isDropDisabled?: boolean;
  onCarInfoChange?: (columnId: string, newInfo: string) => void;
};

export function WorkshopColumn({ column, mechanics, teams, provided, isDropDisabled, onCarInfoChange }: WorkshopColumnProps) {
  const isAvailableList = column.id === 'available';
  const title = column.title.replace('Spor ', '');

  const handleCarInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onCarInfoChange) {
      onCarInfoChange(column.id, e.target.value);
    }
  };

  const hasCarInfo = column.carInfo && column.carInfo.trim() !== '';

  if (isAvailableList) {
    // This column is now handled directly in workshop-planner.tsx to allow for edit buttons.
    // This component will just render the placeholder for dnd.
    return <div ref={provided.innerRef} {...provided.droppableProps} className="min-h-[100px]">{provided.placeholder}</div>
  }

  return (
    <div ref={provided.innerRef} {...provided.droppableProps} className={cn("h-full", isAvailableList ? "" : "w-full flex-shrink-0")}>
      <Card className={cn(
          "flex flex-col h-full", 
          isAvailableList ? 'border-0 shadow-none bg-transparent' : 'bg-muted/50',
          hasCarInfo && 'bg-destructive/20'
        )}>
        <CardHeader className={cn(isAvailableList ? 'px-4 pt-4 pb-2' : 'p-4', 'text-center')}>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {!isAvailableList && (
            <Input
              placeholder="Bilinfo..."
              value={column.carInfo || ''}
              onChange={handleCarInfoChange}
              className="mt-2 h-8 text-xs"
              disabled={isDropDisabled}
            />
          )}
        </CardHeader>
        <CardContent className="flex-grow p-2 overflow-hidden">
          <ScrollArea className={cn("h-full", isAvailableList ? 'pr-4' : '')}>
            <div className={cn("min-h-[100px] transition-colors duration-200 rounded-md", isAvailableList ? '' : 'p-2')}>
              {mechanics.map((mechanic, index) => (
                <Draggable key={mechanic.id} draggableId={mechanic.id} index={index} isDragDisabled={isDropDisabled}>
                  {(provided) => (
                    <MechanicCard
                      mechanic={mechanic}
                      team={mechanic.teamId ? teams[mechanic.teamId] : undefined}
                      provided={provided}
                    />
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
