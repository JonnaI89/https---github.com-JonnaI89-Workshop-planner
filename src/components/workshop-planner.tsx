
"use client";

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import type { WorkshopState, Mechanic, Team, Column } from '@/types';
import { WorkshopColumn } from './workshop-column';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Users, Wrench, Eye, Pencil } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { ScrollArea } from './ui/scroll-area';
import { Draggable } from '@hello-pangea/dnd';
import { MechanicCard } from './mechanic-card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";


const allTrackIds = [
    'track-1', 'track-2', 'track-3', 'track-4', 'track-5', 'track-6', 'track-7', 'track-8', 'track-9', 'track-11', 'track-12', 'track-13', 'track-14', 'track-15', 'track-16', 'track-17', 'track-18', 'track-19',
    'nybil',
];

type WorkshopPlannerProps = {
    isAdmin: boolean;
    workshopState: WorkshopState | null;
}

const availableTeamColors = [
    'border-blue-500',
    'border-green-500',
    'border-yellow-500',
    'border-purple-500',
    'border-pink-500',
    'border-indigo-500',
    'border-teal-500',
    'border-orange-500',
    'border-cyan-500',
];

export function WorkshopPlanner({ isAdmin, workshopState }: WorkshopPlannerProps) {
  const [data, setData] = useState<WorkshopState | null>(workshopState);
  const [editingMechanic, setEditingMechanic] = useState<Mechanic | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (workshopState) {
      setData(workshopState);
    }
  }, [workshopState]);
  
  const updateFirestore = async (newData: WorkshopState) => {
    try {
      const workshopDocRef = doc(db, "workshop/main");
      await setDoc(workshopDocRef, newData, { merge: true });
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
    const newMechanic: Mechanic = { id, name };
    if (teamId && teamId !== 'no-team') {
      newMechanic.teamId = teamId;
    }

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
  
  const editMechanic = (mechanicId: string, name: string, teamId?: string) => {
    if (!data) return;
    
    const updatedMechanic: Mechanic = { ...data.mechanics[mechanicId], name };

    if (teamId && teamId !== 'no-team') {
      updatedMechanic.teamId = teamId;
    } else {
      delete updatedMechanic.teamId;
    }
    
    const newData = {
      ...data,
      mechanics: {
        ...data.mechanics,
        [mechanicId]: updatedMechanic
      }
    };
    setData(newData);
    updateFirestore(newData);
    setEditingMechanic(null);
    toast({ title: "Mekaniker oppdatert" });
  };

  const deleteMechanic = (mechanicId: string) => {
    if (!data) return;

    const mechanicName = data.mechanics[mechanicId]?.name || 'Ukjent';
    const newMechanics = { ...data.mechanics };
    delete newMechanics[mechanicId];

    const newColumns = { ...data.columns };
    for (const columnId in newColumns) {
      newColumns[columnId].mechanicIds = newColumns[columnId].mechanicIds.filter(
        id => id !== mechanicId
      );
    }

    const newData = {
      ...data,
      mechanics: newMechanics,
      columns: newColumns,
    };

    setData(newData);
    updateFirestore(newData);
    toast({
      title: "Mekaniker slettet",
      description: `${mechanicName} er fjernet fra systemet.`,
      variant: 'destructive'
    });
  };


  const addTeam = (name: string) => {
    if (!data) return;
    const id = `team-${new Date().getTime()}`;

    const usedColors = Object.values(data.teams).map(t => t.color);
    const nextColor = availableTeamColors.find(c => !usedColors.includes(c)) || availableTeamColors[Math.floor(Math.random() * availableTeamColors.length)];
    
    const newTeam: Team = { id, name, color: nextColor };
    const newData = { ...data, teams: { ...data.teams, [id]: newTeam } };
    setData(newData);
    updateFirestore(newData);
    toast({ title: "Team opprettet", description: `Team ${name} er opprettet.` });
  };
  
  const deleteTeam = (teamId: string) => {
    if (!data) return;
    const teamName = data.teams[teamId]?.name || 'Ukjent';
    const newTeams = {...data.teams};
    delete newTeams[teamId];
    
    const newMechanics = {...data.mechanics};
    Object.values(newMechanics).forEach(m => {
        if (m.teamId === teamId) {
            delete m.teamId;
        }
    });

    const newData = {...data, teams: newTeams, mechanics: newMechanics };
    setData(newData);
    updateFirestore(newData);
    toast({
      title: 'Team slettet',
      description: `Team ${teamName} er fjernet.`,
      variant: 'destructive'
    })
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

  const AddMechanicForm = ({onFinished}: {onFinished: () => void}) => {
    if (!data) return null;
    const [name, setName] = useState('');
    const [teamId, setTeamId] = useState<string | undefined>();
    return (
      <form onSubmit={(e) => { e.preventDefault(); addMechanic(name, teamId); onFinished(); }}>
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
                    <SelectItem value="no-team">Ikke tildelt</SelectItem>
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

  const EditMechanicForm = ({ mechanic }: { mechanic: Mechanic }) => {
    if (!data) return null;
    const [name, setName] = useState(mechanic.name);
    const [teamId, setTeamId] = useState<string | undefined>(mechanic.teamId);

    return (
      <form onSubmit={(e) => { e.preventDefault(); editMechanic(mechanic.id, name, teamId); }}>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-name" className="text-right">Navn</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-team" className="text-right">Team</Label>
             <Select onValueChange={setTeamId} value={teamId} defaultValue={mechanic.teamId || 'no-team'}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Velg et team" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="no-team">Ikke tildelt</SelectItem>
                    {Object.values(data.teams).map(team => (
                        <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit">Lagre endringer</Button>
      </form>
    );
  };
  
  const AddTeamForm = ({onFinished}: {onFinished: () => void}) => {
    const [name, setName] = useState('');
    return (
      <form onSubmit={(e) => { e.preventDefault(); addTeam(name); onFinished(); }}>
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

  const renderTrack = (colId: string, customTitle?: string) => {
    if (!data) return null;
    let column: Column | undefined = data.columns[colId];
    if (!column) return <div className="bg-card"></div>;

    if (customTitle) {
      column = { ...column, title: customTitle };
    }
    
    return (
      <Droppable droppableId={colId} key={colId} isDropDisabled={!isAdmin}>
        {(provided, snapshot) => (
          <div className={`transition-colors duration-200 h-full ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}>
            <WorkshopColumn
              column={column as Column}
              mechanics={(column as Column).mechanicIds.map(id => data.mechanics[id])}
              teams={data.teams}
              provided={provided}
              isDropDisabled={!isAdmin}
              onCarInfoChange={handleCarInfoChange}
            />
          </div>
        )}
      </Droppable>
    );
  };

  if (!data) {
    return <div>Laster data...</div>;
  }

  const availableMechanics = data.columns['available'].mechanicIds.map(id => data.mechanics[id]).filter(Boolean);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-screen bg-background font-sans">
        {isAdmin && (
            <aside className="w-[380px] flex-shrink-0 bg-card border-r flex flex-col">
            <div className="p-4 border-b">
                <h1 className="text-2xl font-bold text-primary">WorkshopFlow</h1>
                <p className="text-muted-foreground">Verkstedplanlegger</p>
            </div>
            <div className="flex-grow flex flex-col overflow-hidden p-4">
                <h2 className="text-base font-semibold mb-2 text-center">{data.columns['available'].title}</h2>
                <ScrollArea className="flex-grow">
                  <Droppable droppableId="available" isDropDisabled={!isAdmin}>
                      {(provided, snapshot) => (
                          <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`min-h-[100px] p-2 transition-colors duration-200 rounded-md ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}
                          >
                              {availableMechanics.map((mechanic, index) => (
                                  <Draggable key={mechanic.id} draggableId={mechanic.id} index={index} isDragDisabled={!isAdmin}>
                                      {(provided) => (
                                          <div className="flex items-center gap-2 mb-2">
                                            <div className="flex-grow">
                                                <MechanicCard
                                                    mechanic={mechanic}
                                                    team={mechanic.teamId ? data.teams[mechanic.teamId] : undefined}
                                                    provided={provided}
                                                />
                                            </div>
                                            <Dialog open={editingMechanic?.id === mechanic.id} onOpenChange={(open) => !open && setEditingMechanic(null)}>
                                                <DialogTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingMechanic(mechanic)}>
                                                        <Pencil size={14} />
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Rediger Mekaniker</DialogTitle>
                                                    </DialogHeader>
                                                    {editingMechanic && <EditMechanicForm mechanic={editingMechanic} />}
                                                </DialogContent>
                                            </Dialog>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                                  <Trash2 size={14} />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    Denne handlingen kan ikke angres. Dette vil permanent slette mekanikeren <strong>{mechanic.name}</strong>.
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>Avbryt</AlertDialogCancel>
                                                  <AlertDialogAction onClick={() => deleteMechanic(mechanic.id)} className="bg-destructive hover:bg-destructive/90">Slett</AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                          </div>
                                      )}
                                  </Draggable>
                              ))}
                              {provided.placeholder}
                          </div>
                      )}
                  </Droppable>
                </ScrollArea>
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
                                <DialogContent><DialogHeader><DialogTitle>Ny Mekaniker</DialogTitle></DialogHeader><AddMechanicForm onFinished={() => document.querySelector('[data-radix-dialog-trigger]')?.parentElement?.querySelector('button[aria-label="Close"]')?.click()} /></DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-0">
                            <Accordion type="single" collapsible>
                                <AccordionItem value="teams" className="border-none">
                                    <AccordionTrigger className="p-4 hover:no-underline">
                                        <CardTitle className='text-lg flex items-center gap-2'><Users size={20}/> Behandle Team</CardTitle>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-4 pb-4 space-y-2">
                                        {Object.values(data.teams).map(team => (
                                            <div key={team.id} className='flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md'>
                                                <span>{team.name}</span>
                                                <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                    <Button variant='ghost' size='icon' className='h-7 w-7' onClick={(e) => e.stopPropagation()}>
                                                        <Trash2 size={14}/>
                                                    </Button>
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                      <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
                                                      <AlertDialogDescription>
                                                        Denne handlingen vil slette teamet <strong>{team.name}</strong> og fjerne alle mekanikere fra det.
                                                      </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                      <AlertDialogCancel>Avbryt</AlertDialogCancel>
                                                      <AlertDialogAction onClick={() => deleteTeam(team.id)} className="bg-destructive hover:bg-destructive/90">Slett</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                  </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        ))}
                                        <Dialog>
                                            <DialogTrigger asChild><Button className='w-full' variant='outline'><PlusCircle size={16} className="mr-2"/>Opprett team</Button></DialogTrigger>
                                            <DialogContent><DialogHeader><DialogTitle>Nytt Team</DialogTitle></DialogHeader><AddTeamForm onFinished={() => document.querySelector('[data-radix-dialog-trigger]')?.parentElement?.querySelector('button[aria-label="Close"]')?.click()}/></DialogContent>
                                        </Dialog>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>
            </aside>
        )}
       
        <main className="flex-1 flex flex-col overflow-auto p-4">
             <div className="grid grid-cols-10 grid-rows-[auto_1fr] gap-px bg-border border border-border flex-grow">
                {/* Top Row */}
                {renderTrack('track-1', 'ADR\n1')}
                {renderTrack('track-2', 'GRAV\n2')}
                {renderTrack('track-3', 'GRAV\n3')}
                {renderTrack('track-4', '4')}
                {renderTrack('track-5', '5')}
                {renderTrack('track-6', '6')}
                {renderTrack('track-7', '7')}
                {renderTrack('track-8', '8')}
                {renderTrack('track-9', 'BUSS\n9')}
                {renderTrack('nybil', 'NYBIL')}
            </div>
            <div className="mt-px grid grid-cols-10 grid-rows-[auto_1fr] gap-px bg-border border border-border flex-grow">
                {/* Bottom Row */}
                {renderTrack('track-11', 'ADR\n11')}
                {renderTrack('track-12', '12')}
                {renderTrack('track-13', '13')}
                {renderTrack('track-14', 'VASKEHALL\n14')}
                {renderTrack('track-15', 'KRAN\n15')}
                {renderTrack('track-16', 'KRAN\n16')}
                {renderTrack('track-17', 'KRAN\n17')}
                {renderTrack('track-18', 'KRAN\n18')}
                {renderTrack('track-19', 'KRAN\n19')}
                <div className="bg-background"></div>
            </div>
        </main>
      </div>
    </DragDropContext>
  );
}
