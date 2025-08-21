"use client";

import type { DraggableProvided } from '@hello-pangea/dnd';
import type { Mechanic, Team } from '@/types';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Wrench } from 'lucide-react';

type MechanicCardProps = {
  mechanic: Mechanic;
  team: Team | undefined;
  provided: DraggableProvided;
};

const teamColors: { [key: string]: string } = {
  'team-a': 'border-blue-500',
  'team-b': 'border-green-500',
  'team-c': 'border-yellow-500',
};

export function MechanicCard({ mechanic, team, provided }: MechanicCardProps) {
  const teamColorClass = team ? teamColors[team.id] || 'border-gray-300' : 'border-gray-300';

  return (
    <Card
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={cn(
        'p-3 mb-2 bg-card/80 backdrop-blur-sm shadow-md hover:shadow-lg transition-shadow duration-200 border-l-4',
        teamColorClass
      )}
    >
      <div className="flex items-center gap-3">
        <Wrench className="h-5 w-5 text-muted-foreground" />
        <div className="flex flex-col">
          <p className="font-medium text-sm text-card-foreground">{mechanic.name}</p>
          {team && <p className="text-xs text-muted-foreground">{team.name}</p>}
        </div>
      </div>
    </Card>
  );
}
