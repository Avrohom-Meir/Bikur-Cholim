'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/page-header';
import { useFirestore } from '@/firebase';
import { collection, writeBatch, getDocs, doc } from 'firebase/firestore';
import { smsDispatches, smsResponses } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Rocket, Trash2 } from 'lucide-react';

export default function SeedPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);

    const handleSeed = async () => {
        setIsLoading(true);
        try {
            const batch = writeBatch(firestore);

            const dispatchesCollection = collection(firestore, 'dispatches');
            smsDispatches.forEach((dispatch) => {
                const docRef = doc(dispatchesCollection, dispatch.id);
                batch.set(docRef, dispatch);
            });

            const responsesCollection = collection(firestore, 'responses');
            smsResponses.forEach((response) => {
                const docRef = doc(responsesCollection, response.id);
                batch.set(docRef, response);
            });

            await batch.commit();

            toast({
                title: 'Database Seeded!',
                description: `${smsDispatches.length} dispatches and ${smsResponses.length} responses have been added to Firestore.`,
            });

        } catch (error) {
            console.error("Error seeding database: ", error);
            toast({
                variant: 'destructive',
                title: 'Error Seeding Database',
                description: 'Could not write seed data to Firestore. Check console for details.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = async () => {
        setIsLoading(true);
        try {
            const batch = writeBatch(firestore);

            const dispatchesSnapshot = await getDocs(collection(firestore, 'dispatches'));
            dispatchesSnapshot.forEach(doc => batch.delete(doc.ref));

            const responsesSnapshot = await getDocs(collection(firestore, 'responses'));
            responsesSnapshot.forEach(doc => batch.delete(doc.ref));

            await batch.commit();

            toast({
                title: 'Database Cleared',
                description: 'All SMS dispatches and responses have been deleted.',
            });

        } catch (error) {
            console.error("Error clearing database: ", error);
            toast({
                variant: 'destructive',
                title: 'Error Clearing Database',
                description: 'Could not clear data. Check console for details.',
            });
        } finally {
            setIsLoading(false);
        }
    }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Database Seeding" />
      <main className="px-6 pb-6">
        <div className="mx-auto max-w-xl">
            <Card>
                <CardHeader>
                    <CardTitle>SMS Workflow Seed Data</CardTitle>
                    <CardDescription>
                        Use these actions to populate or clear your Firestore database with mock data for the SMS dispatch and response workflow. This allows you to test the entire flow from sending a request to assigning a volunteer.
                    </CardDescription>
                </CardHeader>
                <CardContent className='flex items-center gap-4'>
                    <Button onClick={handleSeed} disabled={isLoading}>
                        <Rocket className='mr-2 h-4 w-4' />
                        {isLoading ? 'Processing...' : 'Seed SMS Data'}
                    </Button>
                    <Button variant="destructive" onClick={handleClear} disabled={isLoading}>
                        <Trash2 className='mr-2 h-4 w-4' />
                        {isLoading ? 'Processing...' : 'Clear SMS Data'}
                    </Button>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
