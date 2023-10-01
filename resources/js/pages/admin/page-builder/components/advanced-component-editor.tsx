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
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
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
    Type,
    Trash2,
    FileText,
    Grid,
    Layers,
} from 'lucide-react';
import { PageSection, ComponentType, ResponsiveSettings } from '@/types/page-builder';
import { toast } from 'sonner';

interface AdvancedComponentEditorProps {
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
    accept?: string;
    itemName?: string;
    maxItems?: number;
    rows?: number;
    min?: number;
    max?: number;
    step?: number;
}

// Advanced Rich Text Editor with more features
const AdvancedRichTextEditor: React.FC<{
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}> = ({ value, onChange, placeholder }) => {
    const [isPreview, setIsPreview] = useState(false);

    const formatText = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        const content = document.querySelector('[contenteditable]')?.innerHTML || '';
        onChange(content);
    };

    const insertElement = (element: string) => {
        const templates = {
            heading: '<h3>Heading</h3>',
            paragraph: '<p>Paragraph text</p>',
            list: '<ul><li>Item 1</li><li>Item 2</li></ul>',
            link: '<a href="#">Link</a>',
            button: '<button class="btn">Button</button>',
        };

        const template = templates[element as keyof typeof templates];
        if (template) {
            onChange(value + template);
        }
    };

    return (
        <div className="border rounded-lg">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/50">
                {/* Text Formatting */}
                <div className="flex items-center gap-1 mr-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('bold')}
                        className="h-8 w-8 p-0"
                    >
                        <strong>B</strong>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('italic')}
                        className="h-8 w-8 p-0"
                    >
                        <em>I</em>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('underline')}
                        className="h-8 w-8 p-0"
                    >
                        <u>U</u>
                    </Button>
                </div>

                <Separator orientation="vertical" className="h-4" />

                {/* Alignment */}
                <div className="flex items-center gap-1 mr-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('justifyLeft')}
                        className="h-8 px-2 text-xs"
                    >
                        Left
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('justifyCenter')}
                        className="h-8 px-2 text-xs"
                    >
                        Center
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText('justifyRight')}
                        className="h-8 px-2 text-xs"
                    >
                        Right
                    </Button>
                </div>

                <Separator orientation="vertical" className="h-4" />

                {/* Insert Elements */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Insert
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48">
                        <div className="grid gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => insertElement('heading')}
                                className="justify-start"
                            >
                                <Type className="h-4 w-4 mr-2" />
                                Heading
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => insertElement('paragraph')}
                                className="justify-start"
                            >
                                <FileText className="h-4 w-4 mr-2" />
                                Paragraph
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => insertElement('list')}
                                className="justify-start"
                            >
                                <Grid className="h-4 w-4 mr-2" />
                                List
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => insertElement('link')}
                                className="justify-start"
                            >
                                <Link className="h-4 w-4 mr-2" />
                                Link
                            </Button>
                        </div>
                    </PopoverContent>
                </Popover>

                <Separator orientation="vertical" className="h-4" />

                {/* Preview Toggle */}
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsPreview(!isPreview)}
                    className="h-8 px-2"
                >
                    {isPreview ? <Code className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {isPreview ? 'Edit' : 'Preview'}
                </Button>
            </div>

            {/* Editor Content */}
            {isPreview ? (
                <div
                    className="p-4 min-h-[200px] prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            ) : (
                <div
                    contentEditable
                    className="w-full p-4 min-h-[200px] outline-none"
                    dangerouslySetInnerHTML={{ __html: value }}
                    onInput={(e) => onChange(e.currentTarget.innerHTML)}
                    data-placeholder={placeholder}
                />
            )}
        </div>
    );
};

// Advanced File Upload with multiple options
const AdvancedFileUpload: React.FC<{
    value: string;
    onChange: (value: string) => void;
    accept?: string;
    type?: 'image' | 'video' | 'file';
    multiple?: boolean;
}> = ({ value, onChange, accept = 'image/*', type = 'image', multiple = false }) => {
    const [isUrl, setIsUrl] = useState(!!value && value.startsWith('http'));
    const [uploadUrl, setUploadUrl] = useState(value);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        setIsUploading(true);
        try {
            // In a real implementation, upload to server
            const file = files[0];
            const fileUrl = URL.createObjectURL(file);
            onChange(fileUrl);
            setUploadUrl(fileUrl);
            toast.success('File berhasil diunggah');
        } catch {
            toast.error('Gagal mengunggah file');
        } finally {
            setIsUploading(false);
        }
    };

    const handleUrlChange = (url: string) => {
        setUploadUrl(url);
        onChange(url);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant={!isUrl ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsUrl(false)}
                >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload File
                </Button>
                <Button
                    type="button"
                    variant={isUrl ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsUrl(true)}
                >
                    <Link className="h-4 w-4 mr-2" />
                    Gunakan URL
                </Button>
            </div>

            {isUrl ? (
                <div className="space-y-2">
                    <Input
                        type="url"
                        value={uploadUrl}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        placeholder={`Masukkan URL ${type}...`}
                    />
                    <p className="text-xs text-muted-foreground">
                        Contoh: https://example.com/{type}.jpg
                    </p>
                </div>
            ) : (
                <div className="space-y-2">
                    <Input
                        type="file"
                        accept={accept}
                        multiple={multiple}
                        onChange={handleFileUpload}
                        disabled={isUploading}
                    />
                    <p className="text-xs text-muted-foreground">
                        {type === 'image' ? 'Format: JPG, PNG, WebP (Max: 2MB)' :
                            type === 'video' ? 'Format: MP4, WebM (Max: 10MB)' :
                                'Format file yang didukung'}
                    </p>
                </div>
            )}

            {/* Preview */}
            {uploadUrl && (
                <div className="mt-4">
                    <Label className="text-sm font-medium">Preview:</Label>
                    <div className="mt-2 border rounded-lg p-4">
                        {type === 'image' ? (
                            <img
                                src={uploadUrl}
                                alt="Preview"
                                className="max-w-full h-40 object-cover rounded"
                            />
                        ) : type === 'video' ? (
                            <video
                                src={uploadUrl}
                                className="max-w-full h-40 object-cover rounded"
                                controls
                            />
                        ) : (
                            <div className="flex items-center gap-2">
                                <FileText className="h-8 w-8 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">File terpilih</p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {uploadUrl}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// Repeater Field Component for arrays
const RepeaterField: React.FC<{
    value: unknown[];
    onChange: (value: unknown[]) => void;
    fields: Record<string, FieldConfig>;
    itemName: string;
    maxItems?: number;
}> = ({ value, onChange, fields, itemName, maxItems = 10 }) => {
    const items = Array.isArray(value) ? value : [];

    const addItem = () => {
        if (items.length >= maxItems) {
            toast.error(`Maksimal ${maxItems} ${itemName}`);
            return;
        }

        const newItem: Record<string, unknown> = {};
        Object.entries(fields).forEach(([key, field]) => {
            newItem[key] = field.default || '';
        });

        onChange([...items, newItem]);
    };

    const removeItem = (index: number) => {
        onChange(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: string, newValue: unknown) => {
        const updatedItems = [...items];
        const currentItem = updatedItems[index] as Record<string, unknown>;
        updatedItems[index] = {
            ...currentItem,
            [field]: newValue,
        };
        onChange(updatedItems);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{itemName} ({items.length})</Label>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addItem}
                    disabled={items.length >= maxItems}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah {itemName}
                </Button>
            </div>

            {items.map((item, index) => (
                <Card key={index} className="relative">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm">
                                {itemName} #{index + 1}
                            </CardTitle>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(index)}
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {Object.entries(fields).map(([fieldKey, fieldConfig]) => (
                            <div key={fieldKey}>
                                <Label className="text-sm">{fieldConfig.label}</Label>
                                {fieldConfig.type === 'text' ? (
                                    <Input
                                        value={(item as Record<string, unknown>)[fieldKey] as string || ''}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                    />
                                ) : fieldConfig.type === 'textarea' ? (
                                    <Textarea
                                        value={(item as Record<string, unknown>)[fieldKey] as string || ''}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                        rows={3}
                                    />
                                ) : fieldConfig.type === 'image' ? (
                                    <AdvancedFileUpload
                                        value={(item as Record<string, unknown>)[fieldKey] as string || ''}
                                        onChange={(value) => updateItem(index, fieldKey, value)}
                                        type="image"
                                    />
                                ) : (
                                    <Input
                                        value={(item as Record<string, unknown>)[fieldKey] as string || ''}
                                        onChange={(e) => updateItem(index, fieldKey, e.target.value)}
                                        placeholder={fieldConfig.placeholder}
                                    />
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            ))}

            {items.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                        <Plus className="h-5 w-5" />
                    </div>
                    <p className="text-sm">Belum ada {itemName}</p>
                    <p className="text-xs">Klik tombol "Tambah {itemName}" untuk memulai</p>
                </div>
            )}
        </div>
    );
};

export default function AdvancedComponentEditor({
    section,
    componentConfig,
    onSave,
    onCancel
}: AdvancedComponentEditorProps) {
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
    const [activeDevice, setActiveDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

    // Track if form has been modified
    const isFormModified = () => {
        return JSON.stringify(formData.content) !== JSON.stringify(section.content) ||
            JSON.stringify(formData.styles) !== JSON.stringify(section.styles) ||
            JSON.stringify(formData.responsive_settings) !== JSON.stringify(section.responsive_settings) ||
            JSON.stringify(formData.animation_settings) !== JSON.stringify(section.animation_settings) ||
            formData.is_visible !== section.is_visible ||
            formData.is_active !== section.is_active;
    };

    // Check if specific field has been modified
    const isFieldModified = (fieldKey: string) => {
        return JSON.stringify(formData.content[fieldKey]) !== JSON.stringify(section.content[fieldKey]);
    };

    // Helper component for field labels with modification indicator
    const FieldLabel = ({ fieldKey, fieldConfig }: { fieldKey: string; fieldConfig: FieldConfig }) => (
        <Label htmlFor={fieldKey} className="flex items-center gap-2">
            {fieldConfig.label}
            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
            {isFieldModified(fieldKey) && (
                <Badge variant="secondary" className="text-xs">
                    Modified
                </Badge>
            )}
        </Label>
    );

    const handleContentChange = (field: string, value: unknown) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [field]: value,
            },
        }));
    };

    const handleStyleChange = (field: string, value: unknown) => {
        setFormData(prev => ({
            ...prev,
            styles: {
                ...prev.styles,
                [field]: value,
            },
        }));
    };

    const handleResponsiveChange = (device: string, field: string, value: unknown) => {
        setFormData(prev => ({
            ...prev,
            responsive_settings: {
                ...prev.responsive_settings,
                [device]: {
                    ...prev.responsive_settings?.[device as keyof ResponsiveSettings],
                    [field]: value,
                },
            },
        }));
    };

    const handleReset = () => {
        setFormData({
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
        toast.success('Form telah di-reset ke nilai awal');
    };

    const handleSave = () => {
        // Validate required fields
        const requiredFields = Object.entries(componentConfig.fields || {})
            .filter(([, config]) => config.required)
            .map(([key]) => key);

        const missingFields = requiredFields.filter(field =>
            !formData.content[field] ||
            (typeof formData.content[field] === 'string' && !formData.content[field].trim())
        );

        if (missingFields.length > 0) {
            toast.error(`Field wajib belum diisi: ${missingFields.join(', ')}`);
            return;
        }

        // Only send changed data
        const changedData: Partial<PageSection> = {};

        // Check if content has changed
        if (JSON.stringify(formData.content) !== JSON.stringify(section.content)) {
            changedData.content = formData.content;
        }

        // Check if styles have changed
        if (JSON.stringify(formData.styles) !== JSON.stringify(section.styles)) {
            changedData.styles = formData.styles;
        }

        // Check if responsive settings have changed
        if (JSON.stringify(formData.responsive_settings) !== JSON.stringify(section.responsive_settings)) {
            changedData.responsive_settings = formData.responsive_settings;
        }

        // Check if animation settings have changed
        if (JSON.stringify(formData.animation_settings) !== JSON.stringify(section.animation_settings)) {
            changedData.animation_settings = formData.animation_settings;
        }

        // Check if visibility has changed
        if (formData.is_visible !== section.is_visible) {
            changedData.is_visible = formData.is_visible;
        }

        // Check if active status has changed
        if (formData.is_active !== section.is_active) {
            changedData.is_active = formData.is_active;
        }

        // Only save if there are changes
        if (Object.keys(changedData).length === 0) {
            toast.info('Tidak ada perubahan yang disimpan');
            return;
        }

        // Send only the changed data along with the section ID
        onSave({
            ...section,
            ...changedData
        });
    };

    const renderField = (fieldKey: string, fieldConfig: FieldConfig) => {
        const value = formData.content[fieldKey];

        switch (fieldConfig.type) {
            case 'rich_text':
                return (
                    <div className="space-y-2">
                        <FieldLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />
                        <AdvancedRichTextEditor
                            value={typeof value === 'string' ? value : ''}
                            onChange={(newValue) => handleContentChange(fieldKey, newValue)}
                            placeholder={fieldConfig.placeholder}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'image':
            case 'video':
            case 'file':
                return (
                    <div className="space-y-2">
                        <Label htmlFor={fieldKey}>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <AdvancedFileUpload
                            value={typeof value === 'string' ? value : ''}
                            onChange={(newValue) => handleContentChange(fieldKey, newValue)}
                            type={fieldConfig.type}
                            accept={fieldConfig.accept}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'repeater':
                return (
                    <div className="space-y-2">
                        <Label>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <RepeaterField
                            value={Array.isArray(value) ? value : []}
                            onChange={(newValue) => handleContentChange(fieldKey, newValue)}
                            fields={fieldConfig.fields || {}}
                            itemName={fieldConfig.itemName || 'Item'}
                            maxItems={fieldConfig.maxItems}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'color':
                return (
                    <div className="space-y-2">
                        <Label htmlFor={fieldKey}>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <div className="flex items-center gap-2">
                            <Input
                                type="color"
                                value={typeof value === 'string' ? value : '#000000'}
                                onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                                className="w-12 h-10 p-1 border rounded cursor-pointer"
                            />
                            <Input
                                type="text"
                                value={typeof value === 'string' ? value : ''}
                                onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                                placeholder="#000000"
                                className="font-mono"
                            />
                        </div>
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'select':
                return (
                    <div className="space-y-2">
                        <Label htmlFor={fieldKey}>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <Select
                            value={typeof value === 'string' ? value : ''}
                            onValueChange={(newValue) => handleContentChange(fieldKey, newValue)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder={fieldConfig.placeholder || 'Pilih...'} />
                            </SelectTrigger>
                            <SelectContent>
                                {fieldConfig.options?.map((option: string) => (
                                    <SelectItem key={option} value={option}>
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'textarea':
                return (
                    <div className="space-y-2">
                        <Label htmlFor={fieldKey}>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <Textarea
                            id={fieldKey}
                            value={typeof value === 'string' ? value : ''}
                            onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                            placeholder={fieldConfig.placeholder}
                            rows={fieldConfig.rows || 4}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            case 'boolean':
                return (
                    <div className="flex items-center justify-between py-2">
                        <div className="space-y-1">
                            <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                            {fieldConfig.description && (
                                <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                            )}
                        </div>
                        <Switch
                            id={fieldKey}
                            checked={Boolean(value)}
                            onCheckedChange={(checked) => handleContentChange(fieldKey, checked)}
                        />
                    </div>
                );

            case 'number':
                return (
                    <div className="space-y-2">
                        <Label htmlFor={fieldKey}>
                            {fieldConfig.label}
                            {fieldConfig.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <Input
                            id={fieldKey}
                            type="number"
                            value={typeof value === 'number' ? value : ''}
                            onChange={(e) => handleContentChange(fieldKey, Number(e.target.value))}
                            placeholder={fieldConfig.placeholder}
                            min={fieldConfig.min}
                            max={fieldConfig.max}
                            step={fieldConfig.step}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );

            default:
                return (
                    <div className="space-y-2">
                        <FieldLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />
                        <Input
                            id={fieldKey}
                            type={fieldConfig.type || 'text'}
                            value={typeof value === 'string' ? value : ''}
                            onChange={(e) => handleContentChange(fieldKey, e.target.value)}
                            placeholder={fieldConfig.placeholder}
                        />
                        {fieldConfig.description && (
                            <p className="text-xs text-muted-foreground">{fieldConfig.description}</p>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold">{componentConfig.name}</h3>
                    <p className="text-sm text-muted-foreground">{componentConfig.description}</p>
                </div>
                <Badge variant="outline">{componentConfig.category}</Badge>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="content" className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Content
                    </TabsTrigger>
                    <TabsTrigger value="styles" className="flex items-center gap-2">
                        <Palette className="h-4 w-4" />
                        Style
                    </TabsTrigger>
                    <TabsTrigger value="responsive" className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4" />
                        Responsive
                    </TabsTrigger>
                    <TabsTrigger value="animation" className="flex items-center gap-2">
                        <Layers className="h-4 w-4" />
                        Animation
                    </TabsTrigger>
                </TabsList>

                {/* Content Tab */}
                <TabsContent value="content" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Content Settings</CardTitle>
                            <CardDescription>
                                Customize the content and behavior of this component
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Basic Settings */}
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="section_id">Section ID</Label>
                                    <Input
                                        id="section_id"
                                        value={formData.section_id}
                                        onChange={(e) => setFormData(prev => ({ ...prev, section_id: e.target.value }))}
                                        placeholder="unique-section-id"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        ID unik untuk section ini (digunakan untuk anchor links)
                                    </p>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <Label>Visibility</Label>
                                        <p className="text-xs text-muted-foreground">
                                            Show or hide this section
                                        </p>
                                    </div>
                                    <Switch
                                        checked={formData.is_visible}
                                        onCheckedChange={(checked) =>
                                            setFormData(prev => ({ ...prev, is_visible: checked }))
                                        }
                                    />
                                </div>
                            </div>

                            <Separator />

                            {/* Dynamic Fields */}
                            {componentConfig.fields && Object.entries(componentConfig.fields).map(([fieldKey, fieldConfig]) => (
                                <div key={fieldKey}>
                                    {renderField(fieldKey, fieldConfig as FieldConfig)}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Styles Tab */}
                <TabsContent value="styles" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Style Settings</CardTitle>
                            <CardDescription>
                                Customize the appearance of this component
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Background Color</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="color"
                                            value={formData.styles?.backgroundColor as string || '#ffffff'}
                                            onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                                            className="w-12 h-10 p-1 border rounded cursor-pointer"
                                        />
                                        <Input
                                            type="text"
                                            value={formData.styles?.backgroundColor as string || ''}
                                            onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                                            placeholder="#ffffff"
                                            className="font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Text Color</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="color"
                                            value={formData.styles?.textColor as string || '#000000'}
                                            onChange={(e) => handleStyleChange('textColor', e.target.value)}
                                            className="w-12 h-10 p-1 border rounded cursor-pointer"
                                        />
                                        <Input
                                            type="text"
                                            value={formData.styles?.textColor as string || ''}
                                            onChange={(e) => handleStyleChange('textColor', e.target.value)}
                                            placeholder="#000000"
                                            className="font-mono"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Padding</Label>
                                    <Input
                                        value={formData.styles?.padding as string || ''}
                                        onChange={(e) => handleStyleChange('padding', e.target.value)}
                                        placeholder="2rem 1rem"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Margin</Label>
                                    <Input
                                        value={formData.styles?.margin as string || ''}
                                        onChange={(e) => handleStyleChange('margin', e.target.value)}
                                        placeholder="1rem 0"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Custom CSS</Label>
                                <Textarea
                                    value={formData.styles?.customCss as string || ''}
                                    onChange={(e) => handleStyleChange('customCss', e.target.value)}
                                    placeholder="Custom CSS rules..."
                                    rows={4}
                                    className="font-mono text-sm"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Advanced: Add custom CSS rules for this component
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Responsive Tab */}
                <TabsContent value="responsive" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Responsive Settings</CardTitle>
                            <CardDescription>
                                Configure how this component appears on different devices
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Device Selector */}
                            <div className="flex items-center gap-2">
                                <Button
                                    variant={activeDevice === 'desktop' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setActiveDevice('desktop')}
                                >
                                    <Monitor className="h-4 w-4 mr-2" />
                                    Desktop
                                </Button>
                                <Button
                                    variant={activeDevice === 'tablet' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setActiveDevice('tablet')}
                                >
                                    <Tablet className="h-4 w-4 mr-2" />
                                    Tablet
                                </Button>
                                <Button
                                    variant={activeDevice === 'mobile' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setActiveDevice('mobile')}
                                >
                                    <Smartphone className="h-4 w-4 mr-2" />
                                    Mobile
                                </Button>
                            </div>

                            <Separator />

                            {/* Device-specific Settings */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <Label>Hide on {activeDevice}</Label>
                                        <p className="text-xs text-muted-foreground">
                                            Hide this component on {activeDevice} devices
                                        </p>
                                    </div>
                                    <Switch
                                        checked={formData.responsive_settings?.[activeDevice]?.hidden || false}
                                        onCheckedChange={(checked) =>
                                            handleResponsiveChange(activeDevice, 'hidden', checked)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Custom Styles for {activeDevice}</Label>
                                    <Textarea
                                        value={formData.responsive_settings?.[activeDevice]?.styles?.customCSS as string || ''}
                                        onChange={(e) => handleResponsiveChange(activeDevice, 'styles', {
                                            customCSS: e.target.value
                                        })}
                                        placeholder={`CSS rules for ${activeDevice} devices...`}
                                        rows={3}
                                        className="font-mono text-sm"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Animation Tab */}
                <TabsContent value="animation" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Animation Settings</CardTitle>
                            <CardDescription>
                                Add entrance animations to this component
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Label>Enable Animation</Label>
                                    <p className="text-xs text-muted-foreground">
                                        Add entrance animation when component comes into view
                                    </p>
                                </div>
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
                            </div>

                            {formData.animation_settings?.enabled && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Animation Type</Label>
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
                                                <SelectItem value="zoomOut">Zoom Out</SelectItem>
                                                <SelectItem value="bounce">Bounce</SelectItem>
                                                <SelectItem value="pulse">Pulse</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Duration (ms)</Label>
                                            <Input
                                                type="number"
                                                value={formData.animation_settings?.duration || 500}
                                                onChange={(e) =>
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        animation_settings: {
                                                            ...prev.animation_settings,
                                                            duration: Number(e.target.value)
                                                        }
                                                    }))
                                                }
                                                min={100}
                                                max={3000}
                                                step={100}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Delay (ms)</Label>
                                            <Input
                                                type="number"
                                                value={formData.animation_settings?.delay || 0}
                                                onChange={(e) =>
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        animation_settings: {
                                                            ...prev.animation_settings,
                                                            delay: Number(e.target.value)
                                                        }
                                                    }))
                                                }
                                                min={0}
                                                max={2000}
                                                step={100}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Easing</Label>
                                        <Select
                                            value={formData.animation_settings?.easing || 'ease'}
                                            onValueChange={(value) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        easing: value as 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear'
                                                    }
                                                }))
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ease">Ease</SelectItem>
                                                <SelectItem value="ease-in">Ease In</SelectItem>
                                                <SelectItem value="ease-out">Ease Out</SelectItem>
                                                <SelectItem value="ease-in-out">Ease In Out</SelectItem>
                                                <SelectItem value="linear">Linear</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Trigger</Label>
                                        <Select
                                            value={formData.animation_settings?.trigger || 'scroll'}
                                            onValueChange={(value) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        trigger: value as 'scroll' | 'click' | 'hover' | 'auto'
                                                    }
                                                }))
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="scroll">On Scroll</SelectItem>
                                                <SelectItem value="auto">Auto (Page Load)</SelectItem>
                                                <SelectItem value="click">On Click</SelectItem>
                                                <SelectItem value="hover">On Hover</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label>Repeat Animation</Label>
                                            <p className="text-xs text-muted-foreground">
                                                Repeat animation when trigger occurs again
                                            </p>
                                        </div>
                                        <Switch
                                            checked={formData.animation_settings?.repeat || false}
                                            onCheckedChange={(checked) =>
                                                setFormData(prev => ({
                                                    ...prev,
                                                    animation_settings: {
                                                        ...prev.animation_settings,
                                                        repeat: checked
                                                    }
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-6 border-t">
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={onCancel}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                    </Button>
                    <Button variant="outline" onClick={handleReset}>
                        <FileText className="h-4 w-4 mr-2" />
                        Reset
                    </Button>
                </div>
                <Button onClick={handleSave} disabled={!isFormModified()}>
                    <Save className="h-4 w-4 mr-2" />
                    {isFormModified() ? 'Save Changes' : 'No Changes'}
                </Button>
            </div>
        </div>
    );
}
