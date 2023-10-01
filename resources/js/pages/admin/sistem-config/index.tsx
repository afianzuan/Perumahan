import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Save, Settings, FileText, User, FileImage, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { SistemConfig } from '@/types/sistem-config';
import { BreadcrumbItem } from '@/types';

interface Props {
    configs: SistemConfig[];
}

interface ConfigFormData {
    [key: string]: string | boolean | object;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("admin.dashboard") },
    { title: "Konfigurasi Sistem", href: route("admin.sistem-config.index") },
]

// Define configuration groups with their display names and icons
const configGroups = {
    'app_settings': {
        title: 'Pengaturan Aplikasi',
        description: 'Konfigurasi identitas dan branding aplikasi',
        icon: Settings,
        fields: ['name', 'logo', 'favicon', 'apple_touch_icon', 'full_address'],
        priority: 1
    },
    'signer_info': {
        title: 'Penandatangan Default',
        description: 'Informasi penandatangan dokumen (opsional)',
        icon: User,
        fields: ['position'],
        priority: 2
    },
    'pdf_settings': {
        title: 'Pengaturan PDF',
        description: 'Logo watermark dan footer PDF',
        icon: FileText,
        fields: ['watermark_logo', 'watermark_text', 'footer_text'],
        priority: 3
    }
};

export default function SistemConfigIndex({ configs }: Props) {
    // Convert configs array to object for easier access
    const configsObj = configs.reduce((acc, config) => {
        try {
            if (config.config_type === 'json') {
                acc[config.config_key] = JSON.parse(config.config_value || '{}');
            } else if (config.config_type === 'boolean') {
                acc[config.config_key] = config.config_value === 'true' || config.config_value === '1';
            } else {
                acc[config.config_key] = config.config_value || '';
            }
        } catch {
            acc[config.config_key] = config.config_value || '';
        }
        return acc;
    }, {} as ConfigFormData);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, setData, patch, processing } = useForm<any>(configsObj);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route('admin.sistem-config.update-batch'), {
            onSuccess: () => {
                toast.success('Konfigurasi berhasil disimpan!');
            },
            onError: () => {
                toast.error('Gagal menyimpan konfigurasi!');
            }
        });
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateNestedConfig = (groupKey: string, fieldKey: string, value: any) => {
        const currentGroup = data[groupKey] as object || {};
        setData(groupKey, {
            ...currentGroup,
            [fieldKey]: value
        });
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getNestedValue = (groupKey: string, fieldKey: string): any => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const group = data[groupKey] as any;
        return group?.[fieldKey] || '';
    }; const renderFileInput = (groupKey: string, fieldKey: string, label: string, description?: string) => {
        const currentValue = getNestedValue(groupKey, fieldKey);

        // Get custom descriptions for logo fields
        const getLogoDescription = (fieldKey: string) => {
            const descriptions: { [key: string]: string } = {
                'logo': 'Logo utama aplikasi untuk semua tampilan',
                'favicon': 'Icon yang tampil di tab browser (.ico format)',
                'apple_touch_icon': 'Icon untuk perangkat iOS dan bookmark',
                'watermark_logo': 'Logo untuk watermark pada dokumen PDF'
            };
            return descriptions[fieldKey] || description;
        };

        const customDescription = getLogoDescription(fieldKey);

        const handleFileUpload = async (file: File) => {
            // Validate file type before upload
            const isValidFile = validateFileType(file, fieldKey);
            if (!isValidFile) {
                return;
            }

            const formData = new FormData();
            formData.append('file', file);
            formData.append('group', groupKey);
            formData.append('field', fieldKey);

            try {
                const response = await fetch(route('admin.sistem-config.upload-file'), {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    },
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    updateNestedConfig(groupKey, fieldKey, result.path);
                    toast.success(`File ${file.name} berhasil diupload`);
                } else {
                    toast.error(result.message || 'Upload gagal');
                }
            } catch (error) {
                console.error('Upload error:', error);
                toast.error(`Gagal mengupload file: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        };

        const validateFileType = (file: File, fieldKey: string): boolean => {
            const fileExtension = file.name.split('.').pop()?.toLowerCase();

            if (fieldKey === 'favicon') {
                if (!['ico', 'png'].includes(fileExtension || '')) {
                    toast.error('Favicon harus berformat .ico atau .png');
                    return false;
                }
                if (file.size > 1024 * 1024) { // 1MB
                    toast.error('Ukuran favicon maksimal 1MB');
                    return false;
                }
            } else if (fieldKey === 'apple_touch_icon') {
                if (fileExtension !== 'png') {
                    toast.error('Apple Touch Icon harus berformat .png');
                    return false;
                }
                if (file.size > 1024 * 1024) { // 1MB
                    toast.error('Ukuran Apple Touch Icon maksimal 1MB');
                    return false;
                }
            } else {
                const allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'];
                if (!allowedTypes.includes(fileExtension || '')) {
                    toast.error(`Format file tidak didukung. Gunakan: ${allowedTypes.join(', ')}`);
                    return false;
                }
                if (file.size > 2048 * 1024) { // 2MB
                    toast.error('Ukuran file maksimal 2MB');
                    return false;
                }
            }

            return true;
        };

        return (
            <div className="space-y-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">{label}</Label>
                        {fieldKey === 'favicon' && (
                            <Badge variant="outline" className="text-xs">ICO</Badge>
                        )}
                        {fieldKey === 'apple_touch_icon' && (
                            <Badge variant="outline" className="text-xs">iOS</Badge>
                        )}
                    </div>
                    {customDescription && (
                        <p className="text-sm text-muted-foreground">{customDescription}</p>
                    )}
                </div>

                {/* Current file preview */}
                {currentValue && (
                    <div className="p-4 border rounded-lg bg-muted/50">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <img
                                    src={currentValue.startsWith('/') ? currentValue : `/${currentValue}`}
                                    alt={label}
                                    className="h-16 w-16 object-contain rounded-lg border bg-white shadow-sm"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.style.display = 'none';
                                        const nextEl = target.nextElementSibling as HTMLElement;
                                        if (nextEl) nextEl.style.display = 'flex';
                                    }}
                                />
                                <div className="h-16 w-16 bg-muted rounded-lg hidden items-center justify-center border">
                                    <FileImage className="h-8 w-8 text-muted-foreground" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">File saat ini</p>
                                <p className="text-xs text-muted-foreground break-all">{currentValue}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* File upload */}
                <div className="flex items-center gap-3">
                    <Input
                        type="file"
                        accept={
                            fieldKey === 'favicon' ? '.ico,.png' :
                                fieldKey === 'apple_touch_icon' ? '.png' :
                                    'image/*'
                        }
                        onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                await handleFileUpload(file);
                            }
                        }}
                        className="flex-1"
                    />
                    <Button type="button" variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Pilih File
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                    {fieldKey === 'favicon'
                        ? 'Format yang didukung: ICO, PNG (disarankan 32x32 atau 16x16 pixel, maksimal 1MB)'
                        : fieldKey === 'apple_touch_icon'
                            ? 'Format yang didukung: PNG (disarankan 180x180 pixel untuk iOS, maksimal 1MB)'
                            : 'Format yang didukung: JPG, PNG, SVG, WEBP (maksimal 2MB)'
                    }
                </p>
            </div>
        );
    };

    const renderConfigGroup = (groupKey: string, groupConfig: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        const IconComponent = groupConfig.icon;

        return (
            <Card key={groupKey} className="h-fit">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <IconComponent className="h-5 w-5" />
                        {groupConfig.title}
                    </CardTitle>
                    <CardDescription>{groupConfig.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {groupConfig.fields.map((field: string) => {
                        const fieldValue = getNestedValue(groupKey, field);
                        const fieldLabel = field.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

                        // Special handling for file/logo fields
                        if (field.includes('logo') || field.includes('favicon') || field.includes('icon') || field.includes('image')) {
                            return (
                                <div key={field}>
                                    {renderFileInput(groupKey, field, fieldLabel)}
                                </div>
                            );
                        }

                        // Text area for longer content
                        if (field.includes('text') || field.includes('address') || field.includes('full_address')) {
                            return (
                                <div key={field} className="space-y-2">
                                    <Label className="text-sm font-medium">{fieldLabel}</Label>
                                    <Textarea
                                        value={fieldValue}
                                        onChange={(e) => updateNestedConfig(groupKey, field, e.target.value)}
                                        rows={field.includes('full_address') ? 3 : 2}
                                        className="resize-none"
                                        placeholder={`Masukkan ${fieldLabel.toLowerCase()}...`}
                                    />
                                </div>
                            );
                        }

                        // Regular input for other fields
                        return (
                            <div key={field} className="space-y-2">
                                <Label className="text-sm font-medium">{fieldLabel}</Label>
                                <Input
                                    value={fieldValue}
                                    onChange={(e) => updateNestedConfig(groupKey, field, e.target.value)}
                                    placeholder={`Masukkan ${fieldLabel.toLowerCase()}...`}
                                />
                            </div>
                        );
                    })}
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Konfigurasi Sistem" />

            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Konfigurasi Sistem</h1>
                        <p className="text-muted-foreground mt-2">
                            Kelola branding aplikasi, logo, favicon, dan pengaturan sistem lainnya
                        </p>
                    </div>
                </div>

                {/* Configuration Form */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Priority-based Layout for Configuration Groups */}
                    <div className="space-y-6">
                        {/* App Settings (Full Width) */}
                        <div className="w-full">
                            {renderConfigGroup('app_settings', configGroups['app_settings'])}
                        </div>

                        {/* Other Settings (Grid Layout) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {Object.entries(configGroups)
                                .filter(([groupKey]) => groupKey !== 'app_settings')
                                .sort(([, a], [, b]) => (a.priority || 999) - (b.priority || 999))
                                .map(([groupKey, groupConfig]) =>
                                    renderConfigGroup(groupKey, groupConfig)
                                )
                            }
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-4 pt-6 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.location.reload()}
                            disabled={processing}
                        >
                            Reset
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="min-w-[120px]"
                        >
                            {processing ? (
                                <>
                                    <Settings className="mr-2 h-4 w-4 animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    Simpan Konfigurasi
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
