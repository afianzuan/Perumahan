import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
    Settings as SettingsIcon,
    Bell,
    Calendar,
    Clock,
    Save
} from 'lucide-react';

interface AutomationSettings {
    auto_generate_bills: boolean;
    auto_send_reminders: boolean;
    reminder_days_before: number;
    overdue_reminder_days: number;
    telegram_notifications: boolean;
    email_notifications: boolean;
    generate_on_day: number;
    working_hours_start: string;
    working_hours_end: string;
}

interface Props {
    settings: AutomationSettings;
}

export default function Settings({ settings }: Props) {
    return (
        <AppLayout>
            <Head title="Pengaturan Billing Automation" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Pengaturan Billing Automation</h1>
                    <p className="text-muted-foreground">
                        Konfigurasi sistem otomatis untuk penagihan dan reminder
                    </p>
                </div>

                <div className="grid gap-6">
                    {/* Pengaturan Otomatis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <SettingsIcon className="h-5 w-5" />
                                Pengaturan Otomatis
                            </CardTitle>
                            <CardDescription>
                                Atur fitur otomatis untuk sistem billing
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Generate Tagihan Otomatis</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Buat tagihan secara otomatis setiap bulan
                                    </p>
                                </div>
                                <Switch checked={settings.auto_generate_bills} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Kirim Reminder Otomatis</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim pengingat pembayaran secara otomatis
                                    </p>
                                </div>
                                <Switch checked={settings.auto_send_reminders} />
                            </div>

                            <Separator />

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="generate_day">Tanggal Generate Tagihan</Label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="generate_day"
                                            type="number"
                                            min="1"
                                            max="31"
                                            className="pl-10"
                                            value={settings.generate_on_day}
                                            readOnly
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Tanggal setiap bulan untuk generate tagihan
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reminder_days">Hari Sebelum Jatuh Tempo</Label>
                                    <div className="relative">
                                        <Bell className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="reminder_days"
                                            type="number"
                                            min="1"
                                            max="30"
                                            className="pl-10"
                                            value={settings.reminder_days_before}
                                            readOnly
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim reminder berapa hari sebelum jatuh tempo
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="overdue_days">Reminder Tunggakan (Hari)</Label>
                                    <div className="relative">
                                        <Bell className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="overdue_days"
                                            type="number"
                                            min="1"
                                            max="90"
                                            className="pl-10"
                                            value={settings.overdue_reminder_days}
                                            readOnly
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Interval reminder untuk tagihan yang overdue
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pengaturan Notifikasi */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5" />
                                Pengaturan Notifikasi
                            </CardTitle>
                            <CardDescription>
                                Atur channel notifikasi untuk reminder
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Notifikasi Telegram</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim notifikasi melalui Telegram Bot
                                    </p>
                                </div>
                                <Switch checked={settings.telegram_notifications} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Notifikasi Email</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim notifikasi melalui email
                                    </p>
                                </div>
                                <Switch checked={settings.email_notifications} />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Jam Kerja */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Jam Kerja Sistem
                            </CardTitle>
                            <CardDescription>
                                Atur jam operasional untuk sending notifikasi
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="start_time">Jam Mulai</Label>
                                    <Input
                                        id="start_time"
                                        type="time"
                                        value={settings.working_hours_start}
                                        readOnly
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="end_time">Jam Selesai</Label>
                                    <Input
                                        id="end_time"
                                        type="time"
                                        value={settings.working_hours_end}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Notifikasi hanya akan dikirim dalam rentang jam kerja ini
                            </p>
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex justify-end gap-4">
                                <Button variant="outline">
                                    Reset ke Default
                                </Button>
                                <Button>
                                    <Save className="h-4 w-4 mr-2" />
                                    Simpan Pengaturan
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
