
"use client";

import type { DroppableProvided } from '@hello-pangea/dnd';
import { Draggable } from '@hello-pangea/dnd';
import type { Column, Mechanic, Team } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MechanicCard } from './mechanic-card';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

type WorkshopColumnProps = {
  column: Column;
  mechanics: Mechanic[];
  teams: Record<string, Team>;
  provided: DroppableProvided;
  isDropDisabled?: boolean;
};

export function WorkshopColumn({ column, mechanics, teams, provided, isDropDisabled }: WorkshopColumnProps) {
  const isAvailableList = column.id === 'available';
  const title = column.title.replace('Spor ', '');

  return (
    <div ref={provided.innerRef} {...provided.droppableProps} className={cn("h-full", isAvailableList ? "" : "w-full flex-shrink-0")}>
      <Card className={cn("flex flex-col h-full", isAvailableList ? 'border-0 shadow-none bg-transparent' : 'bg-muted/50')}>
        <CardHeader className={cn(isAvailableList ? 'px-4 pt-4 pb-2' : 'p-4', 'text-center')}>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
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
        {!isAvailableList && (
            <CardFooter className="p-4 pt-0 text-center flex justify-center">
                <p className="text-base font-semibold">{title}</p>
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
