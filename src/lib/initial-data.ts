import type { WorkshopState } from '@/types';

export const initialData: WorkshopState = {
  mechanics: {
    'mech-1': { id: 'mech-1', name: 'Jan Halvorsen', teamId: 'team-a' },
    'mech-2': { id: 'mech-2', name: 'Ola Nordmann', teamId: 'team-a' },
    'mech-3': { id: 'mech-3', name: 'Kari Svendsen', teamId: 'team-b' },
    'mech-4': { id: 'mech-4', name: 'Sven Åge', teamId: 'team-c' },
    'mech-5': { id: 'mech-5', name: 'Erik Johnsen', teamId: 'team-b' },
    'mech-6': { id: 'mech-6', name: 'Lars Larsen' },
  },
  teams: {
    'team-a': { id: 'team-a', name: 'Team Alpha', color: 'border-blue-500' },
    'team-b': { id: 'team-b', name: 'Team Bravo', color: 'border-green-500' },
    'team-c': { id: 'team-c', name: 'Team Charlie', color: 'border-yellow-500' },
  },
  columns: {
    'available': {
      id: 'available',
      title: 'Tilgjengelige Mekanikere',
      mechanicIds: ['mech-1', 'mech-2', 'mech-3', 'mech-4', 'mech-5', 'mech-6'],
    },
    ...Object.fromEntries(
      [1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19].map(trackNum => [
        `track-${trackNum}`,
        {
          id: `track-${trackNum}`,
          title: `Spor ${trackNum}`,
          mechanicIds: [],
        }
      ])
    ),
    'nybil': {
        id: 'nybil',
        title: 'NYBIL',
        mechanicIds: [],
    }
  },
};
