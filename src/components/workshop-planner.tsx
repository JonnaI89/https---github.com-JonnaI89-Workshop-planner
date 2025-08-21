
"use client";

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import type { WorkshopState, Mechanic, Team } from '@/types';
import { WorkshopColumn } from './workshop-column';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Users, Wrench, Eye } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from '@/lib/firebase';
import Link from 'next/link';


const trackIds = [
    ...Array.from({ length: 9 }, (_, i) => `track-${i + 1}`),
    'nybil',
    ...Array.from({ length: 5 }, (_, i) => `track-${i + 10}`),
    ...Array.from({ length: 4 }, (_, i) => `track-${i + 16}`),
];

type WorkshopPlannerProps = {
    isAdmin: boolean;
    workshopState: WorkshopState | null;
}

export function WorkshopPlanner({ isAdmin, workshopState }: WorkshopPlannerProps) {
  const [data, setData] = useState<WorkshopState | null>(workshopState);
  const { toast } = useToast();

  useEffect(() => {
    if (workshopState) {
      setData(workshopState);
    }
  }, [workshopState]);
  
  const updateFirestore = async (newData: WorkshopState) => {
    try {
      const workshopDocRef = doc(db, "workshop/main");
      await setDoc(workshopDocRef, newData);
    } catch (error) {
      console.error("Error updating Firestore: ", error);
      toast({
        title: "Feil ved oppdatering",
        description: "Kunne ikke lagre endringene i databasen.",
        variant: "destructive",
      });
    }
  };


  const onDragEnd: OnDragEndResponder = (result) => {
    if (!data) return;
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const start = data.columns[source.droppableId];
    const finish = data.columns[destination.droppableId];
    let newData = {...data};

    if (start === finish) {
      const newMechanicIds = Array.from(start.mechanicIds);
      newMechanicIds.splice(source.index, 1);
      newMechanicIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...start,
        mechanicIds: newMechanicIds,
      };

      newData = {
        ...data,
        columns: {
          ...data.columns,
          [newColumn.id]: newColumn,
        },
      };
    } else {
        // Moving from one list to another
        const startMechanicIds = Array.from(start.mechanicIds);
        startMechanicIds.splice(source.index, 1);
        const newStart = {
            ...start,
            mechanicIds: startMechanicIds,
        };

        const finishMechanicIds = Array.from(finish.mechanicIds);
        finishMechanicIds.splice(destination.index, 0, draggableId);
        const newFinish = {
            ...finish,
            mechanicIds: finishMechanicIds,
        };

        newData = {
            ...data,
            columns: {
            ...data.columns,
            [newStart.id]: newStart,
            [newFinish.id]: newFinish,
            },
        };
    }
    
    setData(newData);
    updateFirestore(newData);
  };
  
  const addMechanic = (name: string, teamId?: string) => {
    if (!data) return;
    const id = `mech-${new Date().getTime()}`;
    const newMechanic: Mechanic = { id, name, teamId };
    const availableCol = data.columns['available'];
    const newData = {
      ...data,
      mechanics: { ...data.mechanics, [id]: newMechanic },
      columns: {
        ...data.columns,
        'available': { ...availableCol, mechanicIds: [...availableCol.mechanicIds, id] }
      }
    };
    setData(newData);
    updateFirestore(newData);
    toast({ title: "Mekaniker lagt til", description: `${name} er nå tilgjengelig.` });
  };

  const addTeam = (name: string) => {
    if (!data) return;
    const id = `team-${new Date().getTime()}`;
    const newTeam: Team = { id, name };
    const newData = { ...data, teams: { ...data.teams, [id]: newTeam } };
    setData(newData);
    updateFirestore(newData);
    toast({ title: "Team opprettet", description: `Team ${name} er opprettet.` });
  };
  
  const deleteTeam = (teamId: string) => {
    if (!data) return;
    const newTeams = {...data.teams};
    delete newTeams[teamId];
    const newMechanics = {...data.mechanics};
    Object.values(newMechanics).forEach(m => {
        if (m.teamId === teamId) m.teamId = undefined;
    });
    const newData = {...data, teams: newTeams, mechanics: newMechanics };
    setData(newData);
    updateFirestore(newData);
    toast({title: 'Team fjernet'})
  }

  const handleCarInfoChange = (columnId: string, newInfo: string) => {
    if (!data) return;
    const column = data.columns[columnId];
    if (column) {
      const newColumn = { ...column, carInfo: newInfo };
      const newData = {
        ...data,
        columns: {
          ...data.columns,
          [columnId]: newColumn,
        },
      };
      setData(newData);
      updateFirestore(newData);
    }
  };

  const AddMechanicForm = () => {
    if (!data) return null;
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

  if (!data) {
    return <div>Laster data...</div>;
  }

  return (
    <DragDropContext onDragEnd={onDragEnd} >
      <div className="flex h-screen bg-background font-sans">
        {isAdmin && (
            <aside className="w-[380px] flex-shrink-0 bg-card border-r flex flex-col">
            <div className="p-4 border-b">
                <h1 className="text-2xl font-bold text-primary">WorkshopFlow</h1>
                <p className="text-muted-foreground">Verkstedplanlegger</p>
            </div>
            <div className="flex-grow flex flex-col overflow-hidden">
                    <Droppable droppableId="available" isDropDisabled={!isAdmin}>
                        {(provided) => (
                        <WorkshopColumn
                            column={data.columns['available']}
                            mechanics={data.columns['available'].mechanicIds.map(id => data.mechanics[id])}
                            teams={data.teams}
                            provided={provided}
                            isDropDisabled={!isAdmin}
                        />
                        )}
                    </Droppable>
                </div>
                <div className='p-4 border-t space-y-4'>
                    <Link href="/mechanic-view" target="_blank" rel="noopener noreferrer">
                        <Button className='w-full' variant='default'><Eye size={16} className="mr-2"/>Mekanikervisning</Button>
                    </Link>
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
                                    <Button variant='ghost' size='icon' className='h-7 w-7' onClick={() => deleteTeam(team.id)}>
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
        )}
       
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-grow p-6 overflow-auto">
            <Card className="bg-card/70">
              <CardHeader>
                <CardTitle>Verksted</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-5 md:grid-cols-10 gap-4">
                {trackIds.map(colId => {
                  const column = data.columns[colId];
                  if (!column) return null;
                  return (
                    <Droppable droppableId={colId} key={colId} isDropDisabled={!isAdmin}>
                      {(provided, snapshot) => (
                        <div className={`transition-colors duration-200 rounded-lg ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}>
                          <WorkshopColumn
                            column={column}
                            mechanics={column.mechanicIds.map(id => data.mechanics[id])}
                            teams={data.teams}
                            provided={provided}
                            isDropDisabled={!isAdmin}
                            onCarInfoChange={handleCarInfoChange}
                          />
                        </div>
                      )}
                    </Droppable>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </DragDropContext>
  );
}
