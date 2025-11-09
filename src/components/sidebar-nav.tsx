'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookHeart,
  Car,
  LayoutGrid,
  MessageSquare,
  Users,
  CalendarCheck,
} from 'lucide-react';

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { AppLogo } from '@/components/icons';
import { Separator } from './ui/separator';

const links = [
  {
    href: '/',
    label: 'Dashboard',
    icon: LayoutGrid,
  },
  {
    href: '/daily-dispatch',
    label: 'Daily Dispatch',
    icon: CalendarCheck,
  },
  {
    href: '/cases',
    label: 'Cases',
    icon: BookHeart,
  },
  {
    href: '/volunteers',
    label: 'Volunteers',
    icon: Users,
  },
  {
    href: '/drivers',
    label: 'Drivers',
    icon: Car,
  },
  {
    href: '/sms-responses',
    label: 'SMS Responses',
    icon: MessageSquare,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <AppLogo className="size-8 text-primary" />
          <span className="text-lg font-semibold">Kindness Dispatch</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={
                  link.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(link.href)
                }
                tooltip={{ children: link.label }}
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2" />
        <p className="p-2 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Kindness Dispatch
        </p>
      </SidebarFooter>
    </>
  );
}
