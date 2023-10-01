import { NavMain } from '@/components/nav-main';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import type { User } from '@/types/user';
import { Link, usePage } from '@inertiajs/react';
import { Activity, Bell, DollarSign, FileText, LayoutGrid, Megaphone, MessageSquare, Settings, Upload, UserCog, Users } from 'lucide-react';
import AppLogo from './app-logo';

const getMainNavItems = (user: User | null): NavItem[] => {
    const baseItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: user?.role === 'admin' ? '/admin' : user?.role === 'warga' ? '/dashboard' : '/dashboard',
            icon: LayoutGrid,
        },
    ];

    // Menu untuk warga
    if (user?.role === 'warga') {
        baseItems.push(
            {
                title: 'Surat Pengaduan',
                href: '/warga/pengaduan',
                icon: MessageSquare,
            },
            {
                title: 'Data Keluarga',
                href: '/warga/keluarga',
                icon: Users,
            },
            {
                title: 'Administrasi',
                href: '#',
                icon: Upload,
                items: [
                    {
                        title: 'Upload Bukti Pembayaran',
                        href: '/warga/keuangan/upload-bukti',
                    },
                    {
                        title: 'Status Pembayaran',
                        href: '/warga/keuangan',
                    },
                    {
                        title: 'Riwayat Pembayaran',
                        href: '/warga/keuangan/history',
                    },
                    {
                        title: 'Tunggakan',
                        href: '/warga/keuangan/tunggakan',
                    },
                ],
            },
            {
                title: 'Grafik Keuangan',
                href: '/warga/keuangan/grafik',
                icon: DollarSign,
            },
            {
                title: 'Pengumuman',
                href: '/warga/pengumuman',
                icon: Bell,
            },
        );
    }

    // Menu untuk admin
    if (user?.role === 'admin') {
        baseItems.push(
            {
                title: 'Manajemen Warga',
                href: '#',
                icon: Users,
                items: [
                    {
                        title: 'Data Warga',
                        href: '/admin/warga',
                    },
                    {
                        title: 'Kartu Keluarga',
                        href: '/admin/kartu-keluarga',
                    },
                ],
            },
            {
                title: 'Administrasi',
                href: '#',
                icon: FileText,
                items: [
                    {
                        title: 'Kategori Surat',
                        href: '/admin/kategori-surat',
                    },
                    {
                        title: 'Pengaduan',
                        href: '/admin/pengaduan',
                    },
                ],
            },
            {
                title: 'Keuangan',
                href: '#',
                icon: DollarSign,
                items: [
                    {
                        title: 'Pembayaran Iuran',
                        href: '/admin/pembayaran-iuran',
                    },
                    {
                        title: 'Manajemen Keuangan',
                        href: '/admin/keuangan',
                    },
                    {
                        title: 'Jenis Iuran',
                        href: '/admin/jenis-iuran',
                    },
                    {
                        title: 'Laporan Keuangan',
                        href: '/admin/laporan-keuangan',
                    },
                ],
            },
            {
                title: 'Kegiatan',
                href: '#',
                icon: Activity,
                items: [
                    {
                        title: 'Kelola Kegiatan',
                        href: '/admin/kegiatan',
                    },
                ],
            },
            {
                title: 'Komunikasi',
                href: '#',
                icon: Megaphone,
                items: [
                    {
                        title: 'Pengumuman',
                        href: '/admin/pengumuman',
                    },
                    {
                        title: 'Log Telegram',
                        href: '/admin/telegram-log',
                    },
                ],
            },
        );
    }

    // Menu khusus admin
    if (user?.role === 'admin') {
        baseItems.push(
            {
                title: 'Manajemen User',
                href: '#',
                icon: UserCog,
                items: [
                    {
                        title: 'Kelola User',
                        href: '/admin/users',
                    },
                ],
            },
            {
                title: 'Sistem',
                href: '#',
                icon: Settings,
                items: [
                    {
                        title: 'Backup & Restore',
                        href: '/admin/backup',
                    },
                    {
                        title: 'Konfigurasi',
                        href: '/admin/sistem-config',
                    },
                    {
                        title: 'Website',
                        href: '/admin/page-builder',
                    },
                ],
            },
        );
    }

    return baseItems;
};

export function AppSidebar() {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const mainNavItems = getMainNavItems(auth.user);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={auth.user?.role === 'admin' ? '/admin' : auth.user?.role === 'warga' ? '/dashboard' : '/dashboard'} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>
        </Sidebar>
    );
}
