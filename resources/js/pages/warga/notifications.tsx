import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    ExternalLink,
    Megaphone,
    CreditCard,
    Calendar,
    AlertTriangle,
    FileText,
    Settings,
    Filter,
    Search,
    RefreshCw
} from 'lucide-react';
import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import WargaLayout from '@/layouts/app-layout';

interface Notification {
    id: string;
    type: string;
    data: {
        type: string;
        title: string;
        message: string;
        description?: string;
        url?: string;
        icon?: string;
        color?: string;
        created_at: string;
    };
    read_at: string | null;
    created_at: string;
}

const NotificationsPage: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    const breadcrumbs = [
        { title: 'Dashboard', href: '/warga' },
        { title: 'Notifikasi', href: '/warga/notifications' },
    ];    // Fetch all notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/notifications', {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setNotifications(data.notifications);
            } else {
                console.error('Failed to fetch notifications:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    // Mark notification as read
    const markAsRead = async (notificationId: string) => {
        try {
            const response = await fetch(`/api/notifications/${notificationId}/mark-as-read`, {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                setNotifications(prev =>
                    prev.map(n =>
                        n.id === notificationId
                            ? { ...n, read_at: new Date().toISOString() }
                            : n
                    )
                );
            } else {
                console.error('Failed to mark notification as read:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            const response = await fetch('/api/notifications/mark-all-as-read', {
                method: 'PATCH',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                setNotifications(prev =>
                    prev.map(n => ({ ...n, read_at: new Date().toISOString() }))
                );
            }
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    };

    // Delete notification
    const deleteNotification = async (notificationId: string) => {
        try {
            const response = await fetch(`/api/notifications/${notificationId}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                setNotifications(prev => prev.filter(n => n.id !== notificationId));
            }
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    // Get icon for notification type
    const getNotificationIcon = (iconName?: string, notificationType?: string) => {
        const iconMap = {
            'megaphone': Megaphone,
            'credit-card': CreditCard,
            'calendar': Calendar,
            'alert-triangle': AlertTriangle,
            'file-text': FileText,
            'settings': Settings,
        };

        const typeIconMap = {
            'pengumuman': Megaphone,
            'iuran_reminder': CreditCard,
            'kegiatan': Calendar,
            'pengaduan': FileText,
            'emergency': AlertTriangle,
            'maintenance': Settings,
        };

        const IconComponent = iconMap[iconName as keyof typeof iconMap] ||
            typeIconMap[notificationType as keyof typeof typeIconMap] ||
            Bell;

        return <IconComponent className="h-5 w-5" />;
    };

    // Get color for notification
    const getNotificationColor = (color?: string, notificationType?: string) => {
        const colorMap = {
            'blue': 'text-blue-600 bg-blue-100',
            'orange': 'text-orange-600 bg-orange-100',
            'green': 'text-green-600 bg-green-100',
            'red': 'text-red-600 bg-red-100',
            'purple': 'text-purple-600 bg-purple-100',
        };

        const typeColorMap = {
            'pengumuman': 'text-blue-600 bg-blue-100',
            'iuran_reminder': 'text-orange-600 bg-orange-100',
            'kegiatan': 'text-green-600 bg-green-100',
            'pengaduan': 'text-purple-600 bg-purple-100',
            'emergency': 'text-red-600 bg-red-100',
            'maintenance': 'text-gray-600 bg-gray-100',
        };

        return colorMap[color as keyof typeof colorMap] ||
            typeColorMap[notificationType as keyof typeof typeColorMap] ||
            'text-gray-600 bg-gray-100';
    };

    // Handle notification click
    const handleNotificationClick = (notification: Notification) => {
        // Mark as read if unread
        if (!notification.read_at) {
            markAsRead(notification.id);
        }

        // Navigate to URL if available
        if (notification.data.url) {
            router.visit(notification.data.url);
        }
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Filter notifications
    useEffect(() => {
        let filtered = notifications;

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(notification =>
                notification.data.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                notification.data.message.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by type
        if (filterType !== 'all') {
            filtered = filtered.filter(notification => notification.data.type === filterType);
        }

        // Filter by status
        if (filterStatus !== 'all') {
            if (filterStatus === 'unread') {
                filtered = filtered.filter(notification => !notification.read_at);
            } else if (filterStatus === 'read') {
                filtered = filtered.filter(notification => notification.read_at);
            }
        }

        setFilteredNotifications(filtered);
    }, [notifications, searchTerm, filterType, filterStatus]);

    // Fetch notifications on mount
    useEffect(() => {
        fetchNotifications();
    }, []);

    const unreadCount = notifications.filter(n => !n.read_at).length;

    return (
        <WargaLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifikasi" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Bell className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Notifikasi</h1>
                            <p className="text-muted-foreground">
                                {unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            onClick={fetchNotifications}
                            disabled={loading}
                        >
                            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                            Muat Ulang
                        </Button>

                        {unreadCount > 0 && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button>
                                        <CheckCheck className="h-4 w-4 mr-2" />
                                        Tandai Semua Dibaca
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Tandai Semua Sebagai Dibaca?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Semua notifikasi ({unreadCount}) akan ditandai sebagai sudah dibaca. Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={markAllAsRead}>
                                            Ya, Tandai Semua
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Filter className="h-5 w-5" />
                            <span>Filter Notifikasi</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="search">Cari Notifikasi</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="search"
                                        placeholder="Cari judul atau pesan..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Jenis Notifikasi</Label>
                                <Select value={filterType} onValueChange={setFilterType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih jenis" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Jenis</SelectItem>
                                        <SelectItem value="pengumuman">Pengumuman</SelectItem>
                                        <SelectItem value="iuran_reminder">Pengingat Iuran</SelectItem>
                                        <SelectItem value="kegiatan">Kegiatan</SelectItem>
                                        <SelectItem value="pengaduan">Pengaduan</SelectItem>
                                        <SelectItem value="emergency">Darurat</SelectItem>
                                        <SelectItem value="maintenance">Pemeliharaan</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={filterStatus} onValueChange={setFilterStatus}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="unread">Belum Dibaca</SelectItem>
                                        <SelectItem value="read">Sudah Dibaca</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications List */}
                <div className="space-y-4">
                    {loading ? (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                                <p className="text-muted-foreground">Memuat notifikasi...</p>
                            </CardContent>
                        </Card>
                    ) : filteredNotifications.length === 0 ? (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                <p className="text-lg font-medium mb-2">Tidak ada notifikasi</p>
                                <p className="text-muted-foreground">
                                    {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                                        ? 'Tidak ada notifikasi yang sesuai dengan filter yang dipilih.'
                                        : 'Anda belum memiliki notifikasi.'}
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        filteredNotifications.map((notification) => (
                            <Card
                                key={notification.id}
                                className={cn(
                                    "transition-all duration-200 hover:shadow-md",
                                    !notification.read_at && "border-l-4 border-l-blue-500 bg-blue-50/50"
                                )}
                            >
                                <CardContent className="p-6">
                                    <div className="flex items-start space-x-4">
                                        <div className={cn(
                                            "flex-shrink-0 p-3 rounded-full",
                                            getNotificationColor(notification.data.color, notification.data.type)
                                        )}>
                                            {getNotificationIcon(notification.data.icon, notification.data.type)}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between">
                                                <div
                                                    className={cn(
                                                        "cursor-pointer flex-1 mr-4",
                                                        notification.data.url && "hover:text-blue-600"
                                                    )}
                                                    onClick={() => handleNotificationClick(notification)}
                                                >
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <h3 className={cn(
                                                            "text-lg font-medium",
                                                            !notification.read_at && "font-semibold"
                                                        )}>
                                                            {notification.data.title}
                                                        </h3>
                                                        {!notification.read_at && (
                                                            <Badge variant="default" className="text-xs">
                                                                Baru
                                                            </Badge>
                                                        )}
                                                        {notification.data.url && (
                                                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <p className="text-muted-foreground mb-2">
                                                        {notification.data.message}
                                                    </p>
                                                    {notification.data.description && (
                                                        <p className="text-sm text-muted-foreground mb-2">
                                                            {notification.data.description}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-muted-foreground">
                                                        {formatDate(notification.created_at)}
                                                    </p>
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    {!notification.read_at && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => markAsRead(notification.id)}
                                                        >
                                                            <Check className="h-4 w-4 mr-2" />
                                                            Tandai Dibaca
                                                        </Button>
                                                    )}

                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-destructive hover:text-destructive"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Hapus Notifikasi?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    Notifikasi "{notification.data.title}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                <AlertDialogAction
                                                                    onClick={() => deleteNotification(notification.id)}
                                                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                                >
                                                                    Hapus
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </WargaLayout>
    );
};

export default NotificationsPage;
