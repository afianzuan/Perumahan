import * as React from "react"
import { Head, useForm, router } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { AlertCircle, Database, Download, RefreshCw, Trash2, HardDrive, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { DownloadTrigger } from "@/components/ui/download-trigger"
import AppLayout from "@/layouts/app-layout"
import { BreadcrumbItem } from "@/types"
import type { BackupLog, BackupStats } from "@/types/backup"

interface Props {
    backups: {
        data: BackupLog[]
        current_page: number
        last_page: number
        per_page: number
        total: number
        from: number
        to: number
    }
    stats: BackupStats
    config: {
        enabled: boolean
        schedule: {
            enabled: boolean
            frequency: string
            time: string
        }
        retention: {
            keep_daily_backups_for_days: number
            keep_weekly_backups_for_weeks: number
            keep_monthly_backups_for_months: number
            keep_yearly_backups_for_years: number
        }
    }
    filters: {
        search?: string
        type?: string
        status?: string
    }
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("admin.dashboard") },
    { title: "Backup & Restore", href: route("admin.backup.index") },
]

export default function BackupIndex({ backups, stats, config }: Props) {
    const [isCreatingBackup, setIsCreatingBackup] = React.useState(false)
    const [selectedBackupType, setSelectedBackupType] = React.useState('full')

    const { data: configData, setData: setConfigData, patch: updateConfig, processing: updatingConfig } = useForm({
        auto_backup_enabled: config.schedule.enabled,
        backup_frequency: config.schedule.frequency,
        retention_days: config.retention.keep_daily_backups_for_days,
    })

    const createBackup = async () => {
        setIsCreatingBackup(true)
        try {
            await router.post(route('admin.backup.store'), {
                type: selectedBackupType
            })
            toast.success('Backup berhasil dibuat')
        } catch {
            toast.error('Gagal membuat backup')
        } finally {
            setIsCreatingBackup(false)
        }
    }

    const deleteBackup = async (backup: BackupLog) => {
        if (confirm('Apakah Anda yakin ingin menghapus backup ini?')) {
            try {
                await router.delete(route('admin.backup.destroy', backup.id))
                toast.success('Backup berhasil dihapus')
            } catch {
                toast.error('Gagal menghapus backup')
            }
        }
    }

    const restoreBackup = async (backup: BackupLog) => {
        if (confirm('Apakah Anda yakin ingin restore dari backup ini? Semua data saat ini akan diganti!')) {
            try {
                await router.post(route('admin.backup.restore', backup.id))
                toast.success('Restore berhasil dilakukan')
            } catch {
                toast.error('Gagal melakukan restore')
            }
        }
    }

    const updateConfiguration = (e: React.FormEvent) => {
        e.preventDefault()
        updateConfig(route('admin.backup.update-config'), {
            onSuccess: () => {
                toast.success('Konfigurasi backup berhasil diupdate')
            },
            onError: () => {
                toast.error('Gagal mengupdate konfigurasi backup')
            }
        })
    }

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('id-ID')
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'success':
                return <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="mr-1 h-3 w-3" />Berhasil</Badge>
            case 'failed':
                return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Gagal</Badge>
            case 'in_progress':
                return <Badge variant="secondary"><Loader2 className="mr-1 h-3 w-3 animate-spin" />Proses</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Backup & Restore" />

            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Backup & Restore</h1>
                        <p className="text-muted-foreground">
                            Kelola backup database dan file sistem
                        </p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Backup</CardTitle>
                            <Database className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_backups}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Backup Berhasil</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.successful_backups}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Backup Gagal</CardTitle>
                            <XCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.failed_backups}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Ukuran</CardTitle>
                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatFileSize(stats.total_size)}</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Create Backup */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="h-5 w-5" />
                                    Buat Backup Baru
                                </CardTitle>
                                <CardDescription>
                                    Buat backup database dan file sistem
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="backup-type">Tipe Backup</Label>
                                    <Select value={selectedBackupType} onValueChange={setSelectedBackupType}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih tipe backup" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="full">Full Backup (Database + Files)</SelectItem>
                                            <SelectItem value="database">Database Only</SelectItem>
                                            <SelectItem value="files">Files Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button
                                    onClick={createBackup}
                                    disabled={isCreatingBackup}
                                    className="w-full"
                                >
                                    {isCreatingBackup ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Membuat Backup...
                                        </>
                                    ) : (
                                        <>
                                            <Database className="mr-2 h-4 w-4" />
                                            Buat Backup
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Konfigurasi
                            </CardTitle>
                            <CardDescription>
                                Pengaturan backup otomatis
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={updateConfiguration} className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Auto Backup</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Aktifkan backup otomatis
                                        </div>
                                    </div>
                                    <Switch
                                        checked={configData.auto_backup_enabled}
                                        onCheckedChange={(checked) => setConfigData('auto_backup_enabled', checked)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="frequency">Frekuensi</Label>
                                    <Select
                                        value={configData.backup_frequency}
                                        onValueChange={(value) => setConfigData('backup_frequency', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="daily">Harian</SelectItem>
                                            <SelectItem value="weekly">Mingguan</SelectItem>
                                            <SelectItem value="monthly">Bulanan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="retention">Retensi (Hari)</Label>
                                    <Input
                                        id="retention"
                                        type="number"
                                        min="1"
                                        max="365"
                                        value={configData.retention_days}
                                        onChange={(e) => setConfigData('retention_days', parseInt(e.target.value) || 30)}
                                    />
                                </div>

                                <Button type="submit" disabled={updatingConfig} className="w-full">
                                    {updatingConfig ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        'Simpan Konfigurasi'
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Backup List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Riwayat Backup</CardTitle>
                        <CardDescription>
                            Daftar semua backup yang pernah dibuat
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {backups.data.length === 0 ? (
                            <div className="text-center py-8">
                                <Database className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-2 text-sm font-semibold text-gray-900">Belum ada backup</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Mulai dengan membuat backup pertama Anda.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {backups.data.map((backup: BackupLog) => (
                                    <div key={backup.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <Database className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                    <h4 className="font-medium">{backup.filename}</h4>
                                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                        <span>Ukuran: {formatFileSize(backup.size)}</span>
                                                        <span>Tipe: {backup.type}</span>
                                                        <span>Dibuat: {formatDate(backup.created_at)}</span>
                                                    </div>
                                                    {backup.error_message && (
                                                        <div className="mt-1 text-sm text-red-600 flex items-center gap-1">
                                                            <AlertCircle className="h-3 w-3" />
                                                            {backup.error_message}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {getStatusBadge(backup.status)}
                                            {backup.status === 'success' && (
                                                <>
                                                    <DownloadTrigger
                                                        url={route('admin.backup.download', backup.id)}
                                                        variant="outline"
                                                        size="sm"
                                                        onSuccess={() => toast.success('Backup berhasil diunduh')}
                                                        onError={() => toast.error('Gagal mengunduh backup')}
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </DownloadTrigger>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => restoreBackup(backup)}
                                                    >
                                                        <RefreshCw className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => deleteBackup(backup)}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
