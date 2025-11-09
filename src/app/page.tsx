import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cases, drivers, volunteers } from '@/lib/data';
import { BookHeart, Car, Users } from 'lucide-react';
import PageHeader from '@/components/page-header';

export default function DashboardPage() {
  const activeCases = cases.filter((c) => c.status !== 'Closed').length;
  const availableVolunteers = volunteers.length;
  const availableDrivers = drivers.length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" />
      <main className="grid gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
            <BookHeart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCases}</div>
            <p className="text-xs text-muted-foreground">
              Cases needing immediate attention
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Volunteers
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableVolunteers}</div>
            <p className="text-xs text-muted-foreground">
              Ready to provide assistance
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Drivers
            </CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableDrivers}</div>
            <p className="text-xs text-muted-foreground">
              Ready for transport duties
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
