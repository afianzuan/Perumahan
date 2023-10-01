import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
    Bell,
    BellRing,
    Check,
    CheckCheck,
    ExternalLink,
    Megaphone,
    CreditCard,
    Calendar,
    AlertTriangle,
    FileText,
    Settings,
    Clock,
    User,
    Sparkles,
    X,
    Dot,
    Search,
    RefreshCw,
} from 'lucide-react';
import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';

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
        priority?: 'low' | 'normal' | 'high' | 'urgent';
        category?: string;
    };
    read_at: string | null;
    created_at: string;
}

interface NotificationDropdownProps {
    className?: string;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ className }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMorePages, setHasMorePages] = useState(false);

    // Fetch recent notifications for dropdown (limit 10)
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/notifications/recent?limit=10', {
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
                setUnreadCount(data.unread_count);
            } else {
                console.error('Failed to fetch notifications:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch all notifications for modal with pagination
    const fetchAllNotifications = useCallback(async (page = 1, reset = true) => {
        try {
            if (reset) {
                setModalLoading(true);
                setCurrentPage(1);
            } else {
                setLoadingMore(true);
            }

            const response = await fetch(`/api/notifications?per_page=20&page=${page}`, {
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

                if (reset) {
                    setAllNotifications(data.notifications);
                } else {
                    setAllNotifications(prev => [...prev, ...data.notifications]);
                }

                setCurrentPage(data.pagination.current_page);
                setHasMorePages(data.pagination.current_page < data.pagination.last_page);
            } else {
                console.error('Failed to fetch all notifications:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Failed to fetch all notifications:', error);
        } finally {
            if (reset) {
                setModalLoading(false);
            } else {
                setLoadingMore(false);
            }
        }
    }, []);

    // Load more notifications
    const loadMoreNotifications = useCallback(async () => {
        if (!hasMorePages || loadingMore) return;
        await fetchAllNotifications(currentPage + 1, false);
    }, [hasMorePages, loadingMore, currentPage, fetchAllNotifications]);

    // Handle modal close
    const handleModalClose = useCallback((open: boolean) => {
        setIsModalOpen(open);
        if (!open) {
            // Reset state when modal is closed
            setSearchQuery('');
            setFilterType('all');
            setActiveTab('all');
            setCurrentPage(1);
            setHasMorePages(false);
        }
    }, []);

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
                const data = await response.json();
                setUnreadCount(data.unread_count);

                // Update both arrays
                const updateReadStatus = (n: Notification) =>
                    n.id === notificationId
                        ? { ...n, read_at: new Date().toISOString() }
                        : n;

                setNotifications(prev => prev.map(updateReadStatus));
                setAllNotifications(prev => prev.map(updateReadStatus));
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
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                setUnreadCount(0);

                // Update both arrays
                const markAsReadUpdate = (n: Notification) => ({ ...n, read_at: new Date().toISOString() });

                setNotifications(prev => prev.map(markAsReadUpdate));
                setAllNotifications(prev => prev.map(markAsReadUpdate));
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
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setUnreadCount(data.unread_count);
                // Remove from both arrays
                setNotifications(prev => prev.filter(n => n.id !== notificationId));
                setAllNotifications(prev => prev.filter(n => n.id !== notificationId));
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
            'user': User,
            'clock': Clock,
        };

        const typeIconMap = {
            'pengumuman': Megaphone,
            'iuran_reminder': CreditCard,
            'kegiatan': Calendar,
            'pengaduan': FileText,
            'emergency': AlertTriangle,
            'maintenance': Settings,
            'user_activity': User,
            'system': Settings,
        };

        const IconComponent = iconMap[iconName as keyof typeof iconMap] ||
            typeIconMap[notificationType as keyof typeof typeIconMap] ||
            Bell;

        return <IconComponent className="h-5 w-5" />;
    };

    // Get color for notification
    const getNotificationColor = (color?: string, notificationType?: string, priority?: string) => {
        if (priority === 'urgent') return 'text-red-600';
        if (priority === 'high') return 'text-orange-600';

        const colorMap = {
            'blue': 'text-blue-600',
            'orange': 'text-orange-600',
            'green': 'text-green-600',
            'red': 'text-red-600',
            'purple': 'text-purple-600',
            'yellow': 'text-yellow-600',
        };

        const typeColorMap = {
            'pengumuman': 'text-blue-600',
            'iuran_reminder': 'text-orange-600',
            'kegiatan': 'text-green-600',
            'pengaduan': 'text-purple-600',
            'emergency': 'text-red-600',
            'maintenance': 'text-gray-600',
            'user_activity': 'text-indigo-600',
            'system': 'text-slate-600',
        };

        return colorMap[color as keyof typeof colorMap] ||
            typeColorMap[notificationType as keyof typeof typeColorMap] ||
            'text-gray-600';
    };

    // Get priority badge
    const getPriorityBadge = (priority?: string) => {
        if (!priority || priority === 'normal') return null;

        const variants = {
            low: { color: 'bg-gray-100 text-gray-600 border-gray-200', text: 'Rendah' },
            high: { color: 'bg-orange-100 text-orange-700 border-orange-200', text: 'Tinggi' },
            urgent: { color: 'bg-red-100 text-red-700 border-red-200 animate-pulse', text: 'Mendesak' },
        };

        const variant = variants[priority as keyof typeof variants];
        if (!variant) return null;

        return (
            <Badge variant="outline" className={cn('text-xs px-2 py-0.5 font-medium border', variant.color)}>
                {variant.text}
            </Badge>
        );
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
            setIsOpen(false);
        }
    };

    // Format time ago
    const timeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

        if (diffInMinutes < 1) return 'Baru saja';
        if (diffInMinutes < 60) return `${diffInMinutes}m`;

        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}j`;

        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays}h`;

        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    // Filter notifications based on active tab
    const filteredNotifications = notifications.filter(n =>
        activeTab === 'all' ? true : !n.read_at
    );

    // Filter notifications for modal
    const getFilteredModalNotifications = useMemo(() => {
        let filtered = allNotifications;

        // Filter by read status
        if (filterType === 'unread') {
            filtered = filtered.filter(n => !n.read_at);
        } else if (filterType === 'read') {
            filtered = filtered.filter(n => n.read_at);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            filtered = filtered.filter(n =>
                n.data.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.data.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.data.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return filtered;
    }, [allNotifications, filterType, searchQuery]);

    // Fetch notifications on mount and when dropdown opens
    useEffect(() => {
        fetchNotifications();

        // Poll for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen]);

    useEffect(() => {
        if (isModalOpen && allNotifications.length === 0) {
            fetchAllNotifications();
        }
    }, [isModalOpen, allNotifications.length, fetchAllNotifications]);

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "relative h-10 w-10 rounded-xl hover:bg-accent/80 transition-all duration-300 group",
                        unreadCount > 0 && "animate-pulse hover:animate-none",
                        className
                    )}
                >
                    <div className="relative">
                        {unreadCount > 0 ? (
                            <BellRing className="h-5 w-5 text-primary transition-transform group-hover:scale-110" />
                        ) : (
                            <Bell className="h-5 w-5 transition-transform group-hover:scale-110" />
                        )}

                        {/* Notification badge */}
                        {unreadCount > 0 && (
                            <div className="absolute -top-2 -right-2">
                                <Badge
                                    variant="destructive"
                                    className="h-5 w-5 flex items-center justify-center p-0 text-xs font-bold rounded-full bg-gradient-to-br from-red-500 to-pink-500 border-2 border-white dark:border-gray-900 shadow-lg animate-bounce"
                                >
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </Badge>
                            </div>
                        )}

                        {/* Pulse ring for new notifications */}
                        {unreadCount > 0 && (
                            <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping"></div>
                        )}
                    </div>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                className="w-96 p-0 shadow-xl border-0 bg-white dark:bg-gray-900 rounded-xl overflow-hidden"
                align="end"
                side="bottom"
                sideOffset={8}
            >
                {/* Header */}
                <div className="p-4 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-primary/15 rounded-xl">
                                <Bell className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">Notifikasi</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
                                </p>
                            </div>
                        </div>
                        {unreadCount > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={markAllAsRead}
                                className="text-xs h-8 px-3 bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg transition-all duration-200"
                            >
                                <CheckCheck className="h-3 w-3 mr-1.5" />
                                Tandai semua
                            </Button>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex mt-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                        <Button
                            variant={activeTab === 'all' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setActiveTab('all')}
                            className={cn(
                                "flex-1 h-8 text-xs font-medium transition-all  duration-200",
                                activeTab === 'all'
                                    ? " dark:bg-white shadow-sm"
                                    : "hover:bg-white/50 dark:hover:bg-gray-700/50"
                            )}
                        >
                            Semua ({notifications.length})
                        </Button>
                        <Button
                            variant={activeTab === 'unread' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setActiveTab('unread')}
                            className={cn(
                                "flex-1 h-8 text-xs font-medium transition-all duration-200",
                                activeTab === 'unread'
                                    ? " dark:bg-white shadow-sm"
                                    : "hover:bg-white/50 dark:hover:bg-gray-300/50"
                            )}
                        >
                            Belum dibaca ({unreadCount})
                        </Button>
                    </div>
                </div>

                <div
                    className="h-[20rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800"
                    style={{
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#cbd5e0 #f7fafc'
                    }}
                >
                    <div className="p-2">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="inline-flex items-center justify-center w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Memuat notifikasi...</p>
                            </div>
                        ) : filteredNotifications.length === 0 ? (
                            <div className="p-8 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                                    <Bell className="h-8 w-8 text-gray-400" />
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{activeTab === 'all' ? 'Tidak ada notifikasi' : 'Tidak ada notifikasi belum dibaca'}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    Notifikasi baru akan muncul di sini
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {filteredNotifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={cn(
                                            "relative group rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer overflow-hidden",
                                            !notification.read_at
                                                ? "bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200/50 dark:border-blue-800/50"
                                                : "bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                                        )}
                                    >
                                        {/* Unread indicator line */}
                                        {!notification.read_at && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
                                        )}

                                        <div className="p-4 pl-5">
                                            <div className="flex items-start space-x-3">
                                                {/* Icon */}
                                                <div className={cn(
                                                    "flex-shrink-0 p-2 rounded-xl transition-all duration-200",
                                                    !notification.read_at
                                                        ? "bg-white/80 dark:bg-gray-800/80 shadow-sm"
                                                        : "bg-gray-100 dark:bg-gray-800"
                                                )}>
                                                    <span className={getNotificationColor(
                                                        notification.data.color,
                                                        notification.data.type,
                                                        notification.data.priority
                                                    )}>
                                                        {getNotificationIcon(
                                                            notification.data.icon,
                                                            notification.data.type
                                                        )}
                                                    </span>
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div
                                                        className="cursor-pointer"
                                                        onClick={() => handleNotificationClick(notification)}
                                                    >
                                                        <div className="flex items-start justify-between mb-2">
                                                            <div className="flex items-center space-x-2">
                                                                <h5 className={cn(
                                                                    "text-sm leading-tight text-gray-900 dark:text-gray-100",
                                                                    !notification.read_at ? "font-semibold" : "font-medium"
                                                                )}>
                                                                    {notification.data.title}
                                                                </h5>
                                                                {!notification.read_at && (
                                                                    <Dot className="h-4 w-4 text-blue-500 animate-pulse" />
                                                                )}
                                                            </div>
                                                            {getPriorityBadge(notification.data.priority)}
                                                        </div>

                                                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed mb-2">
                                                            {notification.data.message}
                                                        </p>

                                                        {notification.data.description && (
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">
                                                                {notification.data.description}
                                                            </p>
                                                        )}

                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                                <Clock className="h-3 w-3 mr-1" />
                                                                <span>{timeAgo(notification.created_at)}</span>
                                                            </div>
                                                            {notification.data.category && (
                                                                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-white/50 dark:bg-gray-800/50">
                                                                    {notification.data.category}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                                                    {notification.data.url && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-7 w-7 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleNotificationClick(notification);
                                                            }}
                                                        >
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                        </Button>
                                                    )}

                                                    {!notification.read_at && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-7 w-7 p-0 hover:bg-green-100 dark:hover:bg-green-900/30"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                markAsRead(notification.id);
                                                            }}
                                                        >
                                                            <Check className="h-3.5 w-3.5" />
                                                        </Button>
                                                    )}

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            deleteNotification(notification.id);
                                                        }}
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <Dialog open={isModalOpen} onOpenChange={handleModalClose}>
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                className="w-full text-sm font-medium hover:bg-white dark:hover:bg-gray-800 rounded-lg transition-all duration-200"
                                onClick={() => {
                                    setIsModalOpen(true);
                                    fetchAllNotifications();
                                }}
                            >
                                <div className="flex items-center justify-center py-2">
                                    <Sparkles className="h-4 w-4 mr-2 text-primary" />
                                    <span className="text-gray-700 dark:text-gray-300">Lihat semua notifikasi</span>
                                </div>
                            </Button>
                        </DialogTrigger>

                        <DialogContent className="max-w-7xl w-[95vw] sm:w-full h-[95vh] sm:h-[90vh] p-0 mx-2 sm:mx-auto">
                            <DialogHeader className="p-3 sm:p-6 pb-3 sm:pb-4 border-b">
                                <DialogTitle className="text-lg sm:text-2xl font-bold flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-0">
                                    <div className="flex items-center">
                                        <div className="p-1.5 sm:p-2 bg-primary/10 rounded-xl mr-2 sm:mr-3">
                                            <Bell className="h-4 w-4 sm:h-6 sm:w-6 text-primary" />
                                        </div>
                                        <span>Semua Notifikasi</span>
                                    </div>
                                    <span className="ml-0 sm:ml-2 text-xs sm:text-sm font-normal bg-primary/10 text-primary px-2 py-1 rounded-full">
                                        {allNotifications.length} notifikasi
                                    </span>
                                </DialogTitle>

                                {/* Search and Filter Section */}
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mt-4">
                                    <div className="relative flex-1 order-1 sm:order-1">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            placeholder="Cari notifikasi..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10 text-sm"
                                        />
                                    </div>

                                    <div className="flex flex-wrap gap-2 order-2 sm:order-2">
                                        <Button
                                            variant={filterType === 'all' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setFilterType('all')}
                                            className="text-xs sm:text-sm flex-1 sm:flex-none"
                                        >
                                            Semua
                                        </Button>
                                        <Button
                                            variant={filterType === 'unread' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setFilterType('unread')}
                                            className="text-xs sm:text-sm flex-1 sm:flex-none"
                                        >
                                            Belum dibaca
                                        </Button>
                                        <Button
                                            variant={filterType === 'read' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setFilterType('read')}
                                            className="text-xs sm:text-sm flex-1 sm:flex-none"
                                        >
                                            Sudah dibaca
                                        </Button>
                                    </div>

                                    {unreadCount > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={markAllAsRead}
                                            className="whitespace-nowrap text-xs sm:text-sm order-3 sm:order-3"
                                        >
                                            <CheckCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                            <span className="hidden sm:inline">Tandai semua dibaca</span>
                                            <span className="sm:hidden">Tandai semua</span>
                                        </Button>
                                    )}
                                </div>
                            </DialogHeader>

                            <div className="flex-1 overflow-hidden">
                                <ScrollArea className="h-full">
                                    <div className="p-3 sm:p-6">
                                        {modalLoading ? (
                                            <div className="flex items-center justify-center h-64">
                                                <div className="inline-flex items-center justify-center w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mr-3"></div>
                                                <p className="text-sm text-gray-500">Memuat semua notifikasi...</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {getFilteredModalNotifications.length === 0 ? (
                                                    <div className="text-center py-12">
                                                        <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-3xl flex items-center justify-center">
                                                            <Bell className="h-10 w-10 text-gray-400" />
                                                        </div>
                                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                                                            Tidak ada notifikasi
                                                        </h3>
                                                        <p className="text-gray-500 dark:text-gray-400">
                                                            {filterType === 'unread' ? 'Semua notifikasi sudah dibaca' :
                                                                filterType === 'read' ? 'Belum ada notifikasi yang dibaca' :
                                                                    'Belum ada notifikasi untuk ditampilkan'}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        {getFilteredModalNotifications.map((notification: Notification) => (
                                                            <div
                                                                key={notification.id}
                                                                className={cn(
                                                                    "relative group rounded-xl border transition-all duration-200 hover:shadow-lg cursor-pointer overflow-hidden",
                                                                    !notification.read_at
                                                                        ? "bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-800"
                                                                        : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                                                                )}
                                                            >
                                                                {/* Unread indicator line */}
                                                                {!notification.read_at && (
                                                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
                                                                )}

                                                                <div className="p-4 sm:p-5 pl-5 sm:pl-6">
                                                                    <div className="flex items-start space-x-3">
                                                                        {/* Icon */}
                                                                        <div className={cn(
                                                                            "flex-shrink-0 p-2 sm:p-2.5 rounded-xl transition-all duration-200",
                                                                            !notification.read_at
                                                                                ? "bg-white/80 dark:bg-gray-800/80 shadow-sm"
                                                                                : "bg-gray-100 dark:bg-gray-800"
                                                                        )}>
                                                                            <span className={getNotificationColor(
                                                                                notification.data.color,
                                                                                notification.data.type,
                                                                                notification.data.priority
                                                                            )}>
                                                                                {getNotificationIcon(
                                                                                    notification.data.icon,
                                                                                    notification.data.type
                                                                                )}
                                                                            </span>
                                                                        </div>

                                                                        {/* Content */}
                                                                        <div className="flex-1 min-w-0">
                                                                            <div
                                                                                className="cursor-pointer"
                                                                                onClick={() => handleNotificationClick(notification)}
                                                                            >
                                                                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-2 gap-1 sm:gap-0">
                                                                                    <div className="flex items-center space-x-2">
                                                                                        <h4 className={cn(
                                                                                            "text-sm sm:text-base font-medium leading-tight text-gray-900 dark:text-gray-100",
                                                                                            !notification.read_at && "font-semibold"
                                                                                        )}>
                                                                                            {notification.data.title}
                                                                                        </h4>
                                                                                        {!notification.read_at && (
                                                                                            <Dot className="h-4 w-4 text-blue-500 animate-pulse" />
                                                                                        )}
                                                                                    </div>
                                                                                    {getPriorityBadge(notification.data.priority)}
                                                                                </div>

                                                                                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed mb-3">
                                                                                    {notification.data.message}
                                                                                </p>

                                                                                {notification.data.description && (
                                                                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-3">
                                                                                        {notification.data.description}
                                                                                    </p>
                                                                                )}

                                                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                                                                                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                                                        <Clock className="h-3 w-3 mr-1" />
                                                                                        <span>{timeAgo(notification.created_at)}</span>
                                                                                    </div>
                                                                                    {notification.data.category && (
                                                                                        <Badge variant="outline" className="text-xs px-2 py-0.5 bg-white/50 dark:bg-gray-800/50 self-start sm:self-auto">
                                                                                            {notification.data.category}
                                                                                        </Badge>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Actions */}
                                                                        <div className="flex flex-col sm:flex-row space-y-1 sm:space-y-0 sm:space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                                                                            {notification.data.url && (
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    className="h-7 w-7 sm:h-8 sm:w-auto sm:px-3 p-0 sm:p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handleNotificationClick(notification);
                                                                                    }}
                                                                                >
                                                                                    <ExternalLink className="h-3 w-3 sm:mr-1" />
                                                                                    <span className="hidden sm:inline">Buka</span>
                                                                                </Button>
                                                                            )}

                                                                            {!notification.read_at && (
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    className="h-7 w-7 sm:h-8 sm:w-auto sm:px-3 p-0 sm:p-2 hover:bg-green-100 dark:hover:bg-green-900/30"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        markAsRead(notification.id);
                                                                                    }}
                                                                                >
                                                                                    <Check className="h-3 w-3 sm:mr-1" />
                                                                                    <span className="hidden sm:inline">Tandai dibaca</span>
                                                                                </Button>
                                                                            )}

                                                                            <Button
                                                                                variant="ghost"
                                                                                size="sm"
                                                                                className="h-7 w-7 sm:h-8 sm:w-auto sm:px-3 p-0 sm:p-2 text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    deleteNotification(notification.id);
                                                                                }}
                                                                            >
                                                                                <X className="h-3 w-3 sm:mr-1" />
                                                                                <span className="hidden sm:inline">Hapus</span>
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Load More Button */}
                                                {hasMorePages && (
                                                    <div className="flex justify-center mt-4 mb-4">
                                                        <Button
                                                            variant="outline"
                                                            onClick={loadMoreNotifications}
                                                            disabled={loadingMore}
                                                            className="flex items-center gap-2"
                                                        >
                                                            {loadingMore ? (
                                                                <>
                                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                                                    Memuat...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <RefreshCw className="h-4 w-4" />
                                                                    Muat Lebih Banyak
                                                                </>
                                                            )}
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </ScrollArea>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default NotificationDropdown;
