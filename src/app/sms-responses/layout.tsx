import PageHeader from '@/components/page-header';

export default function SmsResponsesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="SMS Response Tracking" />
      <main className="px-6 pb-6">{children}</main>
    </div>
  );
}
