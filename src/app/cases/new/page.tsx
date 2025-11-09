import { CaseForm } from './case-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function NewCasePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Create a New Case</CardTitle>
          <CardDescription>
            Fill out the form below to open a new assistance case. Provide as much detail as possible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CaseForm />
        </CardContent>
      </Card>
    </div>
  );
}
