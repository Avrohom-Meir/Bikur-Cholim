import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import PageHeader from '@/components/page-header';

export default function CasesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Case Management">
        <Button asChild>
          <Link href="/cases/new">
            <PlusCircle />
            <span>Create New Case</span>
          </Link>
        </Button>
      </PageHeader>
      <main className="px-6 pb-6">{children}</main>
    </div>
  );
}
