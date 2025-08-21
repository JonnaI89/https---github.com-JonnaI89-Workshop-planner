
"use client";

import React from 'react';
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
  
  const titleParts = column.title.split('\n');
  const hasMultipleParts = titleParts.length > 1;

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
    <div ref={provided.innerRef} {...provided.droppableProps} className={cn("h-full w-full", isAvailableList ? "" : "")}>
      <Card className={cn(
          "flex flex-col h-full w-full rounded-none border-0", 
          'bg-card',
          hasCarInfo && 'bg-destructive/20'
        )}>
        <CardHeader className={cn('p-1 text-center border-b', 'flex-shrink-0')}>
          <div className="h-12 flex items-center justify-center">
            <CardTitle className="text-xs font-bold whitespace-pre-wrap">
                {hasMultipleParts ? (
                    <div className="flex flex-col items-center">
                      <span className="text-sm leading-tight">{titleParts[0]}</span>
                      <span className="text-xl font-bold leading-tight">{titleParts[1]}</span>
                    </div>
                ) : (
                  <span className="text-xl font-bold">{column.title}</span>
                )}
            </CardTitle>
          </div>
          {!isAvailableList && (
            <Input
              placeholder="Bilinfo..."
              value={column.carInfo || ''}
              onChange={handleCarInfoChange}
              className="mt-1 h-7 text-xs rounded-sm"
              disabled={isDropDisabled}
            />
          )}
        </CardHeader>
        <CardContent className="flex-grow p-1 overflow-hidden">
          <ScrollArea className={cn("h-full w-full", isAvailableList ? 'pr-4' : '')}>
            <div className={cn("min-h-[100px] transition-colors duration-200", isAvailableList ? '' : 'p-1')}>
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
