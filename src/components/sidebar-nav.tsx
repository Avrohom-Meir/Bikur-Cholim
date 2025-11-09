
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookHeart,
  Car,
  LayoutGrid,
  MessageSquare,
  Users,
  CalendarCheck,
  LogOut,
  LogIn,
  UserPlus,
  Rocket,
  FlaskConical,
} from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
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
import { Button } from './ui/button';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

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
    href: '/sms-log',
    label: 'SMS Log',
    icon: MessageSquare,
  },
];

function AuthSection() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            toast({
                title: 'Logged Out',
                description: 'You have been successfully logged out.'
            });
            router.push('/login');
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Logout Failed',
                description: 'An error occurred while logging out.'
            });
        }
    };
    
    if (isUserLoading) {
        return null;
    }

    if (user && !user.isAnonymous) {
        return (
            <div className="flex flex-col gap-2">
                <div className='flex items-center gap-2 px-2'>
                    <Avatar className='w-8 h-8'>
                        <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className='flex-1 overflow-hidden'>
                        <p className='text-sm font-medium truncate'>{user.email}</p>
                    </div>
                </div>
                <Button variant="ghost" onClick={handleLogout} className="justify-start">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-2">
            <Button variant="default" asChild>
                <Link href="/login"><LogIn className='mr-2 h-4 w-4' /> Login</Link>
            </Button>
            <Button variant="secondary" asChild>
                <Link href="/signup"><UserPlus className='mr-2 h-4 w-4' /> Sign Up</Link>
            </Button>
        </div>
    )
}

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <AppLogo className="size-8 text-primary" />
          <span className="text-lg font-semibold">Kindness Dispatch</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {user && !user.isAnonymous && (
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
        )}
      </SidebarContent>
      <SidebarFooter>
        {user && !user.isAnonymous && (
            <>
                <Separator className="my-2" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            isActive={pathname.startsWith('/seed')}
                            tooltip={{ children: 'Seed Data' }}
                        >
                            <Link href="/seed">
                                <Rocket />
                                <span>Seed Data</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            isActive={pathname.startsWith('/sms-test')}
                            tooltip={{ children: 'SMS Test' }}
                        >
                            <Link href="/sms-test">
                                <FlaskConical />
                                <span>SMS Test</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </>
        )}
        <Separator className="my-2" />
        <div className="p-2">
            <AuthSection />
        </div>
      </SidebarFooter>
    </>
  );
}
