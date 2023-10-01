import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import {
    Plus,
    Upload,
    Link,
    Eye,
    Code,
    Palette,
    Smartphone,
    Tablet,
    Monitor,
    Save,
    X,
    Map,
    Type,
    Layout,
    Trash2,
    GripVertical,
} from 'lucide-react';
import { PageSection, ComponentType, ResponsiveSettings } from '@/types/page-builder';
import { toast } from 'sonner';

interface ComponentEditorProps {
    section: PageSection;
    componentConfig: ComponentType;
    onSave: (section: PageSection) => void;
    onCancel: () => void;
}

interface FieldConfig {
    label: string;
    type: string;
    placeholder?: string;
    default?: string | number | boolean | Record<string, unknown> | unknown[];
    options?: string[];
    fields?: Record<string, FieldConfig>;
    required?: boolean;
    description?: string;
}

// Rich Text Editor Component (Simple implementation)
const RichTextEditor: React.FC<{
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}> = ({ value, onChange, placeholder }) => {
    const [isPreview, setIsPreview] = useState(false);

    const handleBold = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            document.execCommand('bold', false, '');
        }
    };

    const handleItalic = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            document.execCommand('italic', false, '');
        }
    };

    return (
        <div className="border rounded-lg">
            <div className="flex items-center gap-2 p-2 border-b bg-muted/50">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleBold}
                    className="h-8 w-8 p-0"
                >
                    <strong>B</strong>
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleItalic}
                    className="h-8 w-8 p-0"
                >
                    <em>I</em>
                </Button>
                <Separator orientation="vertical" className="h-4" />
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsPreview(!isPreview)}
                >
                    {isPreview ? <Code className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
            </div>
            {isPreview ? (
                <div
                    className="p-3 min-h-[120px] prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            ) : (
                <textarea
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full p-3 min-h-[120px] resize-none border-none outline-none"
                />
            )}
        </div>
    );
};

// File Upload Component
const FileUpload: React.FC<{
    value: string;
    onChange: (value: string) => void;
    accept?: string;
    type?: 'image' | 'video' | 'file';
}> = ({ value, onChange, accept = 'image/*', type = 'image' }) => {
    const [isUrl, setIsUrl] = useState(!!value && value.startsWith('http'));
    const [uploadUrl, setUploadUrl] = useState(value);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // In a real implementation, you would upload to server
            // For now, we'll use a placeholder URL
            const fileUrl = URL.createObjectURL(file);
            onChange(fileUrl);
            setUploadUrl(fileUrl);
            toast.success('File uploaded successfully');
        }
    };

    const handleUrlChange = (url: string) => {
        setUploadUrl(url);
        onChange(url);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant={!isUrl ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsUrl(false)}
                >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                </Button>
                <Button
                    type="button"
                    variant={isUrl ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsUrl(true)}
                >
                    <Link className="h-4 w-4 mr-2" />
                    URL
                </Button>
            </div>

            {isUrl ? (
                <Input
                    type="url"
                    value={uploadUrl}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder={`Enter ${type} URL...`}
                />
            ) : (
                <Input
                    type="file"
                    accept={accept}
                    onChange={handleFileUpload}
                />
            )}

            {uploadUrl && (
                <div className="mt-2">
                    {type === 'image' ? (
                        <img
                            src={uploadUrl}
                            alt="Preview"
                            className="max-w-full h-32 object-cover rounded border"
                        />
                    ) : type === 'video' ? (
                        <video
                            src={uploadUrl}
                            className="max-w-full h-32 object-cover rounded border"
                            controls
                        />
                    ) : (
                        <div className="flex items-center gap-2 p-2 border rounded">
                            <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                                📄
                            </div>
                            <span className="text-sm truncate">{uploadUrl}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Map Editor Component
const MapEditor: React.FC<{
    value: Record<string, unknown>;
    onChange: (value: Record<string, unknown>) => void;
}> = ({ value, onChange }) => {
    const [mapData, setMapData] = useState({
        address: (value.address as string) || '',
        embedCode: (value.embedCode as string) || '',
        embedUrl: (value.embedUrl as string) || '',
        type: (value.type as string) || 'embed',
        width: (value.width as string) || '100%',
        height: (value.height as string) || '400px',
    });

    const handleChange = React.useCallback((field: string, newValue: string | number) => {
        const updated = { ...mapData, [field]: newValue };
        setMapData(updated);
        onChange(updated);
    }, [mapData, onChange]);

    const generateMapInstructions = React.useCallback(() => {
        if (mapData.address) {
            toast.info(
                `Untuk menampilkan peta ${mapData.address}:\n\n` +
                `1. Buka Google Maps (maps.google.com)\n` +
                `2. Cari alamat: ${mapData.address}\n` +
                `3. Klik tombol "Share"\n` +
                `4. Pilih "Embed a map"\n` +
                `5. Copy kode iframe dan paste ke form "Embed Code"`,
                { duration: 8000 }
            );
        } else {
            toast.info(
                'Langkah mendapatkan embed code:\n\n' +
                '1. Masukkan alamat lengkap terlebih dahulu\n' +
                '2. Atau langsung paste embed code dari penyedia map\n' +
                '3. Lihat instruksi lengkap di bagian bawah form',
                { duration: 6000 }
            );
        }
    }, [mapData.address]);

    React.useEffect(() => {
        if (mapData.embedCode) {
            // Extract URL from iframe src
            const srcMatch = mapData.embedCode.match(/src="([^"]+)"/);
            if (srcMatch) {
                handleChange('embedUrl', srcMatch[1]);
            }
        }
    }, [mapData.embedCode, handleChange]);

    const getPreviewContent = () => {
        if (mapData.type === 'embed' && mapData.embedUrl) {
            return (
                <iframe
                    src={mapData.embedUrl}
                    width="100%"
                    height="150"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Map Preview"
                />
            );
        } else if (mapData.type === 'address' && mapData.address) {
            return (
                <div className="bg-blue-50 border border-blue-200 h-32 rounded flex items-center justify-center">
                    <div className="text-center">
                        <Map className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <span className="text-blue-700 text-sm block font-medium">{mapData.address}</span>
                        <div className="text-xs text-blue-600 mt-2">
                            Untuk menampilkan peta, dapatkan embed code dari Google Maps
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="mt-2"
                            onClick={generateMapInstructions}
                        >
                            Cara Mendapatkan Embed
                        </Button>
                    </div>
                </div>
            );
        } else {
            return (
                <div className="bg-gray-100 h-32 rounded flex items-center justify-center">
                    <div className="text-center text-gray-500">
                        <Map className="h-8 w-8 mx-auto mb-2" />
                        <span className="text-sm">Konfigurasi peta di atas</span>
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <Label htmlFor="map-type">Jenis Peta</Label>
                <Select
                    value={mapData.type}
                    onValueChange={(value) => handleChange('type', value)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Pilih jenis peta" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="embed">Embed Code/URL</SelectItem>
                        <SelectItem value="address">Alamat</SelectItem>
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                    {mapData.type === 'embed' && 'Paste iframe code atau URL dari Google Maps, OpenStreetMap, dll'}
                    {mapData.type === 'address' && 'Masukkan alamat untuk auto-generate embed Google Maps'}
                </p>
            </div>

            {mapData.type === 'embed' && (
                <div className="space-y-3">
                    <div>
                        <Label htmlFor="embed-code">Embed Code (iframe)</Label>
                        <Textarea
                            id="embed-code"
                            value={mapData.embedCode}
                            onChange={(e) => handleChange('embedCode', e.target.value)}
                            placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." width="600" height="450"...'
                            rows={4}
                        />
                        <p className="text-xs text-muted-foreground">
                            Copy iframe code dari Google Maps → Share → Embed a map
                        </p>
                    </div>

                    <div className="text-center text-muted-foreground">atau</div>

                    <div>
                        <Label htmlFor="embed-url">Direct URL</Label>
                        <Input
                            id="embed-url"
                            value={mapData.embedUrl}
                            onChange={(e) => handleChange('embedUrl', e.target.value)}
                            placeholder="https://www.google.com/maps/embed?pb=..."
                        />
                        <p className="text-xs text-muted-foreground">
                            Paste direct embed URL dari penyedia map manapun
                        </p>
                    </div>
                </div>
            )}

            {mapData.type === 'address' && (
                <div>
                    <Label htmlFor="address">Alamat Lengkap</Label>
                    <Textarea
                        id="address"
                        value={mapData.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                        placeholder="Jl. Sudirman No. 1, Jakarta Pusat, DKI Jakarta 10110, Indonesia"
                        rows={3}
                    />
                    <p className="text-xs text-muted-foreground">
                        Masukkan alamat lengkap, kemudian gunakan tombol instruksi untuk mendapatkan embed code
                    </p>
                </div>
            )}

            {/* Map Dimensions */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="width">Lebar</Label>
                    <Input
                        id="width"
                        value={mapData.width}
                        onChange={(e) => handleChange('width', e.target.value)}
                        placeholder="100%"
                    />
                </div>
                <div>
                    <Label htmlFor="height">Tinggi</Label>
                    <Input
                        id="height"
                        value={mapData.height}
                        onChange={(e) => handleChange('height', e.target.value)}
                        placeholder="400px"
                    />
                </div>
            </div>

            {/* Preview */}
            <div className="bg-green-50 p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                    <Map className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">Preview Peta</span>
                </div>
                {getPreviewContent()}
            </div>

            {/* Quick Links */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm font-medium text-blue-800 mb-2">📍 Cara Mendapatkan Embed Code Peta:</div>
                <div className="space-y-3 text-sm text-blue-700">
                    <div>
                        <div className="font-medium">🗺️ Google Maps (Paling Mudah):</div>
                        <div className="text-xs ml-4 space-y-1">
                            <div>1. Buka <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="underline font-medium">maps.google.com</a></div>
                            <div>2. Cari alamat/lokasi yang diinginkan</div>
                            <div>3. Klik tombol "Share" (ikon berbagi)</div>
                            <div>4. Pilih tab "Embed a map"</div>
                            <div>5. Copy seluruh kode &lt;iframe&gt; dan paste ke form "Embed Code" di atas</div>
                        </div>
                    </div>
                    <div className="border-t pt-2">
                        <div className="font-medium">🌍 Alternatif Penyedia Map:</div>
                        <div className="text-xs ml-4 space-y-1">
                            <div>• <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> - Gratis dan open source</div>
                            <div>• <a href="https://www.mapbox.com" target="_blank" rel="noopener noreferrer" className="underline">Mapbox</a> - Desain kustomisasi tinggi</div>
                            <div>• <a href="https://www.bing.com/maps" target="_blank" rel="noopener noreferrer" className="underline">Bing Maps</a> - Alternatif dari Microsoft</div>
                        </div>
                    </div>
                    <div className="border-t pt-2">
                        <div className="font-medium">💡 Tips:</div>
                        <div className="text-xs ml-4">
                            Semua penyedia map yang mendukung embed iframe bisa digunakan. Yang penting adalah kode &lt;iframe src="..."&gt; nya.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Repeater Field Component
const RepeaterField: React.FC<{
    value: Record<string, unknown>[];
    onChange: (value: Record<string, unknown>[]) => void;
    fields: Record<string, FieldConfig>;
    label: string;
}> = ({ value, onChange, fields, label }) => {
    const [items, setItems] = useState(value || []);

    const addItem = () => {
        const newItem: Record<string, unknown> = {};
        Object.entries(fields).forEach(([key, field]) => {
            newItem[key] = field.default || '';
        });
        const updated = [...items, newItem];
        setItems(updated);
        onChange(updated);
    };

    const removeItem = (index: number) => {
        const updated = items.filter((_, i) => i !== index);
        setItems(updated);
        onChange(updated);
    };

    const updateItem = (index: number, field: string, value: string | number | boolean) => {
        const updated = [...items];
        updated[index][field] = value;
        setItems(updated);
        onChange(updated);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addItem}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Item
                </Button>
            </div>

            {items.map((item, index) => (
                <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Item {index + 1}</span>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(index)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {Object.entries(fields).map(([fieldKey, fieldConfig]) => (
                            <div key={fieldKey}>
                                <Label>{fieldConfig.label}</Label>
                                {fieldConfig.type === 'text' ? (
                                    <Input
                                        value={String(item[fieldKey] || '')}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                    />
                                ) : fieldConfig.type === 'textarea' ? (
                                    <Textarea
                                        value={String(item[fieldKey] || '')}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                        rows={3}
                                    />
                                ) : fieldConfig.type === 'image' ? (
                                    <FileUpload
                                        value={String(item[fieldKey] || '')}
                                        onChange={(value) => updateItem(index, fieldKey, value)}
                                        type="image"
                                    />
                                ) : (
                                    <Input
                                        value={String(item[fieldKey] || '')}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </Card>
            ))}

            {items.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <p>Belum ada item</p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={addItem}
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Item Pertama
                    </Button>
                </div>
            )}
        </div>
    );
};

// Main Component Editor
export default function ComponentEditor({ section, componentConfig, onSave, onCancel }: ComponentEditorProps) {
    const [formData, setFormData] = useState({
        ...section,
        content: { ...section.content },
        styles: { ...section.styles },
        responsive_settings: { ...section.responsive_settings },
        animation_settings: {
            enabled: false,
            type: 'fadeIn' as const,
            duration: 500,
            delay: 0,
            easing: 'ease' as const,
            repeat: false,
            trigger: 'scroll' as const,
            ...section.animation_settings
        },
    });

    const [activeTab, setActiveTab] = useState('content');

    const handleContentChange = (field: string, value: string | number | boolean | Record<string, unknown> | unknown[]) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [field]: value,
            },
        }));
    };

    const handleStyleChange = (field: string, value: string | number | boolean) => {
        setFormData(prev => ({
            ...prev,
            styles: {
                ...prev.styles,
                [field]: value,
            },
        }));
    };

    const handleSave = () => {
        onSave(formData);
    };

    const renderField = (fieldKey: string, fieldConfig: FieldConfig) => {
        const value = formData.content[fieldKey];

        // Special handling for hero section fields based on backgroundType
        if (section.component_type === 'hero' && fieldKey === 'backgroundType') {
            const backgroundType = formData.content.backgroundType as string || 'gradient';

            const getBackgroundTypeHelp = () => {
                switch (backgroundType) {
                    case 'image':
                        return 'Pilih gambar untuk background hero section';
                    case 'video':
                        return 'Upload video untuk background hero section';
                    case 'color':
                        return 'Pilih warna solid untuk background hero section';
                    case 'gradient':
                    default:
                        return 'Menggunakan gradien default sebagai background';
                }
            };

            fieldConfig = {
                ...fieldConfig,
                description: getBackgroundTypeHelp()
            };
        }

        switch (fieldConfig.type) {
            case 'text':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <Input
                            id={fieldKey}
                            value={String(value || fieldConfig.default || '')}
                            onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                            placeholder={fieldConfig.placeholder}
                            required={fieldConfig.required}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'textarea':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <Textarea
                            id={fieldKey}
                            value={String(value || fieldConfig.default || '')}
                            onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                            placeholder={fieldConfig.placeholder}
                            rows={4}
                            required={fieldConfig.required}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'rich_text':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <RichTextEditor
                            value={String(value || fieldConfig.default || '')}
                            onChange={(val) => handleContentChange(fieldKey, val)}
                            placeholder={fieldConfig.placeholder}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'image':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <FileUpload
                            value={String(value || fieldConfig.default || '')}
                            onChange={(val) => handleContentChange(fieldKey, val)}
                            type="image"
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'video':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <FileUpload
                            value={String(value || fieldConfig.default || '')}
                            onChange={(val) => handleContentChange(fieldKey, val)}
                            type="video"
                            accept="video/*"
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'color':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <div className="flex gap-2">
                            <Input
                                type="color"
                                value={String(value || fieldConfig.default || '#1e40af')}
                                onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                                className="w-16 h-10 p-1 border-0"
                            />
                            <Input
                                type="text"
                                value={String(value || fieldConfig.default || '#1e40af')}
                                onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                                placeholder="#1e40af"
                                className="flex-1"
                            />
                        </div>
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'url':
                return (
                    <Input
                        type="url"
                        value={String(value || '')}
                        onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                        placeholder={fieldConfig.placeholder}
                    />
                );

            case 'number':
                return (
                    <Input
                        type="number"
                        value={Number(value || 0)}
                        onChange={(e) => handleContentChange(fieldKey, parseInt(e.target.value))}
                        placeholder={fieldConfig.placeholder}
                    />
                );

            case 'boolean':
                return (
                    <div className="flex items-center space-x-2">
                        <Switch
                            checked={Boolean(value || false)}
                            onCheckedChange={(checked) => handleContentChange(fieldKey, checked)}
                        />
                        <Label>{fieldConfig.label}</Label>
                    </div>
                );

            case 'select':
                return (
                    <div className="space-y-1">
                        <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                        <Select
                            value={String(value || fieldConfig.default || '')}
                            onValueChange={(val) => handleContentChange(fieldKey, val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder={fieldConfig.placeholder} />
                            </SelectTrigger>
                            <SelectContent>
                                {fieldConfig.options?.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {option === 'gradient' ? 'Gradien' :
                                            option === 'image' ? 'Gambar' :
                                                option === 'video' ? 'Video' :
                                                    option === 'color' ? 'Warna Solid' :
                                                        option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}

                        {/* Show mini preview for hero backgroundType */}
                        {section.component_type === 'hero' && fieldKey === 'backgroundType' && (
                            <div className="mt-2 p-3 border rounded-lg">
                                <div className="text-xs font-medium mb-2">Preview Background:</div>
                                <div
                                    className="w-full h-20 rounded border overflow-hidden"
                                    style={{
                                        background: value === 'color' && typeof formData.content.backgroundColor === 'string'
                                            ? formData.content.backgroundColor
                                            : value === 'image' && typeof formData.content.backgroundImage === 'string'
                                                ? `url(${formData.content.backgroundImage}) center/cover`
                                                : value === 'gradient' || !value
                                                    ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
                                                    : '#f3f4f6'
                                    }}
                                >
                                    {value === 'video' && typeof formData.content.backgroundVideo === 'string' && (
                                        <video
                                            src={formData.content.backgroundVideo}
                                            className="w-full h-full object-cover"
                                            muted
                                            loop
                                            autoPlay
                                        />
                                    )}
                                    {(!value || value === 'gradient') && (
                                        <div className="flex items-center justify-center h-full text-white text-xs">
                                            Gradien Default
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                );

            case 'repeater':
                return (
                    <RepeaterField
                        value={Array.isArray(value) ? value : []}
                        onChange={(val) => handleContentChange(fieldKey, val)}
                        fields={fieldConfig.fields || {}}
                        label={fieldConfig.label}
                    />
                );

            case 'map':
                return (
                    <MapEditor
                        value={typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}}
                        onChange={(val) => handleContentChange(fieldKey, val)}
                    />
                );

            default:
                return (
                    <Input
                        value={String(value || '')}
                        onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                        placeholder={fieldConfig.placeholder}
                    />
                );
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold">
                        Edit {componentConfig.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {componentConfig.description}
                    </p>
                </div>
                <Badge variant="secondary">{section.component_type}</Badge>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="content">
                        <Type className="h-4 w-4 mr-2" />
                        Konten
                    </TabsTrigger>
                    <TabsTrigger value="styles">
                        <Palette className="h-4 w-4 mr-2" />
                        Gaya
                    </TabsTrigger>
                    <TabsTrigger value="responsive">
                        <Smartphone className="h-4 w-4 mr-2" />
                        Responsif
                    </TabsTrigger>
                    <TabsTrigger value="animation">
                        <Layout className="h-4 w-4 mr-2" />
                        Animasi
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Konten Komponen</CardTitle>
                            <CardDescription>
                                Konfigurasi konten dan data untuk komponen
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {componentConfig.fields && Object.entries(componentConfig.fields).map(([fieldKey, fieldConfig]) => {
                                // Generate unique key for hero section to force re-render when backgroundType changes
                                const uniqueKey = section.component_type === 'hero'
                                    ? `${fieldKey}-${formData.content.backgroundType || 'gradient'}`
                                    : fieldKey;

                                // Special handling for hero section fields based on backgroundType
                                if (section.component_type === 'hero') {
                                    const backgroundType = formData.content.backgroundType as string || 'gradient';

                                    // Hide certain fields based on backgroundType
                                    if (fieldKey === 'backgroundImage' && backgroundType !== 'image') {
                                        return null;
                                    }
                                    if (fieldKey === 'backgroundVideo' && backgroundType !== 'video') {
                                        return null;
                                    }
                                    if (fieldKey === 'backgroundColor' && backgroundType !== 'color' && backgroundType !== 'gradient') {
                                        return null;
                                    }
                                }

                                return (
                                    <div key={uniqueKey}>
                                        {renderField(fieldKey, fieldConfig as FieldConfig)}
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="styles" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Gaya</CardTitle>
                            <CardDescription>
                                Kustomisasi tampilan visual komponen
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Padding Atas</Label>
                                    <Input
                                        type="number"
                                        value={String(formData.styles?.paddingTop || '')}
                                        onChange={(e) => handleStyleChange('paddingTop', e.target.value)}
                                        placeholder="20"
                                    />
                                </div>
                                <div>
                                    <Label>Padding Bawah</Label>
                                    <Input
                                        type="number"
                                        value={String(formData.styles?.paddingBottom || '')}
                                        onChange={(e) => handleStyleChange('paddingBottom', e.target.value)}
                                        placeholder="20"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label>Warna Latar Belakang</Label>
                                <Input
                                    type="color"
                                    value={String(formData.styles?.backgroundColor || '#ffffff')}
                                    onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label>Custom CSS</Label>
                                <Textarea
                                    value={String(formData.styles?.customCSS || '')}
                                    onChange={(e) => handleStyleChange('customCSS', e.target.value)}
                                    placeholder="/* Custom CSS rules */&#10;.component {&#10;  border-radius: 8px;&#10;}"
                                    rows={6}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="responsive" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Responsif</CardTitle>
                            <CardDescription>
                                Konfigurasi tampilan untuk berbagai ukuran layar
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="mobile">
                                    <AccordionTrigger>
                                        <div className="flex items-center gap-2">
                                            <Smartphone className="h-4 w-4" />
                                            Mobile
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <Switch
                                                checked={!(formData.responsive_settings as ResponsiveSettings)?.mobile?.hidden}
                                                onCheckedChange={(checked) =>
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        responsive_settings: {
                                                            ...prev.responsive_settings,
                                                            mobile: {
                                                                ...(prev.responsive_settings as ResponsiveSettings)?.mobile,
                                                                hidden: !checked
                                                            }
                                                        } as ResponsiveSettings
                                                    }))
                                                }
                                            />
                                            <Label>Tampilkan di Mobile</Label>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="tablet">
                                    <AccordionTrigger>
                                        <div className="flex items-center gap-2">
                                            <Tablet className="h-4 w-4" />
                                            Tablet
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <Switch
                                                checked={!(formData.responsive_settings as ResponsiveSettings)?.tablet?.hidden}
                                                onCheckedChange={(checked) =>
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        responsive_settings: {
                                                            ...prev.responsive_settings,
                                                            tablet: {
                                                                ...(prev.responsive_settings as ResponsiveSettings)?.tablet,
                                                                hidden: !checked
                                                            }
                                                        } as ResponsiveSettings
                                                    }))
                                                }
                                            />
                                            <Label>Tampilkan di Tablet</Label>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="desktop">
                                    <AccordionTrigger>
                                        <div className="flex items-center gap-2">
                                            <Monitor className="h-4 w-4" />
                                            Desktop
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <Switch
                                                checked={!(formData.responsive_settings as ResponsiveSettings)?.desktop?.hidden}
                                                onCheckedChange={(checked) =>
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        responsive_settings: {
                                                            ...prev.responsive_settings,
                                                            desktop: {
                                                                ...(prev.responsive_settings as ResponsiveSettings)?.desktop,
                                                                hidden: !checked
                                                            }
                                                        } as ResponsiveSettings
                                                    }))
                                                }
                                            />
                                            <Label>Tampilkan di Desktop</Label>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="animation" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Animasi</CardTitle>
                            <CardDescription>
                                Konfigurasi efek animasi untuk komponen
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <Switch
                                    checked={formData.animation_settings?.enabled || false}
                                    onCheckedChange={(checked) =>
                                        setFormData(prev => ({
                                            ...prev,
                                            animation_settings: {
                                                ...prev.animation_settings,
                                                enabled: checked
                                            }
                                        }))
                                    }
                                />
                                <Label>Aktifkan Animasi</Label>
                            </div>

                            {formData.animation_settings?.enabled && (
                                <div className="space-y-3">
                                    <div>
                                        <Label>Jenis Animasi</Label>
                                        <Select
                                            value={formData.animation_settings?.type || 'fadeIn'}
                                            onValueChange={(value) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        type: value as 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'zoomIn' | 'zoomOut' | 'bounce' | 'pulse'
                                                    }
                                                }))
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="fadeIn">Fade In</SelectItem>
                                                <SelectItem value="slideUp">Slide Up</SelectItem>
                                                <SelectItem value="slideDown">Slide Down</SelectItem>
                                                <SelectItem value="slideLeft">Slide Left</SelectItem>
                                                <SelectItem value="slideRight">Slide Right</SelectItem>
                                                <SelectItem value="zoomIn">Zoom In</SelectItem>
                                                <SelectItem value="bounce">Bounce</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label>Durasi (ms)</Label>
                                        <Input
                                            type="number"
                                            value={formData.animation_settings?.duration || 1000}
                                            onChange={(e) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        duration: parseInt(e.target.value)
                                                    }
                                                }))
                                            }
                                            placeholder="1000"
                                        />
                                    </div>

                                    <div>
                                        <Label>Delay (ms)</Label>
                                        <Input
                                            type="number"
                                            value={formData.animation_settings?.delay || 0}
                                            onChange={(e) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        delay: parseInt(e.target.value)
                                                    }
                                                }))
                                            }
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center space-x-2">
                    <Switch
                        checked={formData.is_visible}
                        onCheckedChange={(checked) =>
                            setFormData(prev => ({ ...prev, is_visible: checked }))
                        }
                    />
                    <Label>Tampilkan Komponen</Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                    >
                        <X className="h-4 w-4 mr-2" />
                        Batal
                    </Button>
                    <Button
                        onClick={handleSave}
                    >
                        <Save className="h-4 w-4 mr-2" />
                        Simpan
                    </Button>
                </div>
            </div>
        </div>
    );
}
