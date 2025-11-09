
import PageHeader from '@/components/page-header';

export default function VolunteersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Volunteer Directory" />
      <main className="px-6 pb-6">{children}</main>
    </div>
  );
}
