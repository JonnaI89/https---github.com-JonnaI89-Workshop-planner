"use client";

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, OnDragEndResponder } from '@hello-pangea/dnd';
import { initialData } from '@/lib/initial-data';
import type { WorkshopState, Mechanic, Team } from '@/types';
import { WorkshopColumn } from './workshop-column';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Users, Wrench } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const tracksArea1 = Array.from({ length: 11 }, (_, i) => `track-${i + 1}`);
const tracksArea2 = Array.from({ length: 10 }, (_, i) => `track-${i + 10}`);

export function WorkshopPlanner() {
  const [data, setData] = useState<WorkshopState>(initialData);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onDragEnd: OnDragEndResponder = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const start = data.columns[source.droppableId];
    const finish = data.columns[destination.droppableId];

    if (start === finish) {
      const newMechanicIds = Array.from(start.mechanicIds);
      newMechanicIds.splice(source.index, 1);
      newMechanicIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...start,
        mechanicIds: newMechanicIds,
      };

      setData({
        ...data,
        columns: {
          ...data.columns,
          [newColumn.id]: newColumn,
        },
      });
      return;
    }

    // Moving from one list to another
    const startMechanicIds = Array.from(start.mechanicIds);
    startMechanicIds.splice(source.index, 1);
    const newStart = {
      ...start,
      mechanicIds: startMechanicIds,
    };

    const finishMechanicIds = Array.from(finish.mechanicIds);
    if (finish.id !== 'available' && finish.mechanicIds.length > 0) {
      toast({
        title: "Spor er opptatt",
        description: `Spor ${finish.title.split(' ')[1]} har allerede en mekaniker.`,
        variant: 'destructive'
      })
      return;
    }
    finishMechanicIds.splice(destination.index, 0, draggableId);
    const newFinish = {
      ...finish,
      mechanicIds: finishMechanicIds,
    };

    setData({
      ...data,
      columns: {
        ...data.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      },
    });
  };
  
  const addMechanic = (name: string, teamId?: string) => {
    const id = `mech-${new Date().getTime()}`;
    const newMechanic: Mechanic = { id, name, teamId };
    const availableCol = data.columns['available'];
    setData({
      ...data,
      mechanics: { ...data.mechanics, [id]: newMechanic },
      columns: {
        ...data.columns,
        'available': { ...availableCol, mechanicIds: [...availableCol.mechanicIds, id] }
      }
    });
    toast({ title: "Mekaniker lagt til", description: `${name} er nå tilgjengelig.` });
  };

  const addTeam = (name: string) => {
    const id = `team-${new Date().getTime()}`;
    const newTeam: Team = { id, name };
    setData({ ...data, teams: { ...data.teams, [id]: newTeam } });
    toast({ title: "Team opprettet", description: `Team ${name} er opprettet.` });
  };

  const AddMechanicForm = () => {
    const [name, setName] = useState('');
    const [teamId, setTeamId] = useState<string | undefined>();
    return (
      <form onSubmit={(e) => { e.preventDefault(); addMechanic(name, teamId); setName(''); setTeamId(undefined); }}>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Navn</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="team" className="text-right">Team</Label>
             <Select onValueChange={setTeamId} value={teamId}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Velg et team" />
                </SelectTrigger>
                <SelectContent>
                    {Object.values(data.teams).map(team => (
                        <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit">Legg til mekaniker</Button>
      </form>
    );
  };
  
  const AddTeamForm = () => {
    const [name, setName] = useState('');
    return (
      <form onSubmit={(e) => { e.preventDefault(); addTeam(name); setName(''); }}>
         <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="team-name" className="text-right">Teamnavn</Label>
                <Input id="team-name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" required />
            </div>
         </div>
         <Button type="submit">Opprett team</Button>
      </form>
    )
  };

  if (!isClient) {
    return null;
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-screen bg-background font-sans">
        {/* Sidebar */}
        <aside className="w-[380px] flex-shrink-0 bg-card border-r flex flex-col">
           <div className="p-4 border-b">
             <h1 className="text-2xl font-bold text-primary">WorkshopFlow</h1>
             <p className="text-muted-foreground">Verkstedplanlegger</p>
           </div>
           <div className="flex-grow flex flex-col overflow-hidden">
                <Droppable droppableId="available" isDropDisabled={true}>
                    {(provided) => (
                    <WorkshopColumn
                        column={data.columns['available']}
                        mechanics={data.columns['available'].mechanicIds.map(id => data.mechanics[id])}
                        teams={data.teams}
                        provided={provided}
                        isDropDisabled={true}
                    />
                    )}
                </Droppable>
            </div>
            <div className='p-4 border-t space-y-4'>
                <Card>
                    <CardHeader className='pb-2'>
                        <CardTitle className='text-lg flex items-center gap-2'><Wrench size={20}/> Behandle Mekanikere</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Dialog>
                            <DialogTrigger asChild><Button className='w-full' variant='outline'><PlusCircle size={16} className="mr-2"/>Legg til mekaniker</Button></DialogTrigger>
                            <DialogContent><DialogHeader><DialogTitle>Ny Mekaniker</DialogTitle></DialogHeader><AddMechanicForm /></DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
                <Card>
                     <CardHeader className='pb-2'>
                        <CardTitle className='text-lg flex items-center gap-2'><Users size={20}/> Behandle Team</CardTitle>
                    </CardHeader>
                    <CardContent className='space-y-2'>
                        {Object.values(data.teams).map(team => (
                            <div key={team.id} className='flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md'>
                                <span>{team.name}</span>
                                <Button variant='ghost' size='icon' className='h-7 w-7' onClick={() => {
                                    const newTeams = {...data.teams};
                                    delete newTeams[team.id];
                                    const newMechanics = {...data.mechanics};
                                    Object.values(newMechanics).forEach(m => {
                                        if (m.teamId === team.id) m.teamId = undefined;
                                    })
                                    setData({...data, teams: newTeams, mechanics: newMechanics });
                                    toast({title: 'Team fjernet'})
                                }}>
                                    <Trash2 size={14}/>
                                </Button>
                            </div>
                        ))}
                        <Dialog>
                            <DialogTrigger asChild><Button className='w-full' variant='outline'><PlusCircle size={16} className="mr-2"/>Opprett team</Button></DialogTrigger>
                            <DialogContent><DialogHeader><DialogTitle>Nytt Team</DialogTitle></DialogHeader><AddTeamForm /></DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-grow p-6 overflow-auto">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Area 1 */}
              <Card className="bg-card/70">
                <CardHeader>
                  <CardTitle>Hall 1</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {tracksArea1.map(colId => (
                    <Droppable droppableId={colId} key={colId}>
                      {(provided, snapshot) => (
                        <div className={`transition-colors duration-200 rounded-lg ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}>
                          <WorkshopColumn
                            column={data.columns[colId]}
                            mechanics={data.columns[colId].mechanicIds.map(id => data.mechanics[id])}
                            teams={data.teams}
                            provided={provided}
                          />
                        </div>
                      )}
                    </Droppable>
                  ))}
                </CardContent>
              </Card>

              {/* Area 2 */}
              <Card className="bg-card/70">
                <CardHeader>
                  <CardTitle>Hall 2</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {tracksArea2.map(colId => (
                    <Droppable droppableId={colId} key={colId}>
                      {(provided, snapshot) => (
                         <div className={`transition-colors duration-200 rounded-lg ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}>
                            <WorkshopColumn
                                column={data.columns[colId]}
                                mechanics={data.columns[colId].mechanicIds.map(id => data.mechanics[id])}
                                teams={data.teams}
                                provided={provided}
                            />
                        </div>
                      )}
                    </Droppable>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </DragDropContext>
  );
}
