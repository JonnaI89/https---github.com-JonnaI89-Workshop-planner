"use client";

import React, { useState, useEffect } from 'react';
import { WorkshopPlanner } from './workshop-planner';
import { onSnapshot, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { initialData } from '@/lib/initial-data';
import { WorkshopState } from '@/types';
import { useToast } from '@/hooks/use-toast';

type WorkshopViewProps = {
    isAdmin: boolean;
};

export function WorkshopView({ isAdmin }: WorkshopViewProps) {
    const [workshopState, setWorkshopState] = useState<WorkshopState | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const workshopDocRef = doc(db, "workshop/main");

        const unsubscribe = onSnapshot(workshopDocRef, async (docSnap) => {
            if (docSnap.exists()) {
                setWorkshopState(docSnap.data() as WorkshopState);
            } else {
                // Document doesn't exist, create it with initial data
                console.log("No such document! Creating with initial data.");
                try {
                    await setDoc(workshopDocRef, initialData);
                    setWorkshopState(initialData);
                } catch (error) {
                    console.error("Error creating document:", error);
                     toast({
                        title: "Database Feil",
                        description: "Kunne ikke initialisere databasen.",
                        variant: "destructive"
                    });
                }
            }
        }, (error) => {
            console.error("Error listening to workshop state:", error);
            toast({
                title: "Tilkoblingsfeil",
                description: "Kunne ikke koble til databasen for sanntidsoppdateringer.",
                variant: "destructive"
            });
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [toast]);

    if (!workshopState) {
        return <div className="flex h-screen w-full items-center justify-center">Laster verksteddata...</div>;
    }

    return <WorkshopPlanner isAdmin={isAdmin} workshopState={workshopState} />;
}
