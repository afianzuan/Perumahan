import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult
} from '@hello-pangea/dnd';
import {
    Trash2,
    Type,
    AlignLeft,
    FileText,
    Image,
    Table,
    Layout,
    Eye,
    Settings,
    Copy,
    RotateCcw,
    GripVertical
} from 'lucide-react';
import { toast } from 'sonner';

// Types for template blocks
interface TemplateBlock {
    id: string;
    type: 'text' | 'heading' | 'table' | 'image' | 'variable' | 'spacer' | 'divider';
    content: string;
    properties: {
        style?: React.CSSProperties;
        className?: string;
        variableName?: string;
        tableData?: string[][];
        imageUrl?: string;
        alignment?: 'left' | 'center' | 'right' | 'justify';
        fontSize?: string;
        fontWeight?: string;
        color?: string;
        backgroundColor?: string;
        padding?: string;
        margin?: string;
        border?: string;
        size?: 'small' | 'medium' | 'large';
    };
}

interface TemplateSection {
    id: string;
    name: string;
    blocks: TemplateBlock[];
    enabled: boolean;
}

interface TemplateBuilderProps {
    initialHeader?: string;
    initialBody?: string;
    initialFooter?: string;
    useOfficialLetterhead?: boolean;
    templateType?: string;
    paperSize?: string;
    orientation?: string;
    officialLetterhead?: string;
    templateVariables?: Record<string, string>;
    onChange?: (values: {
        template_header: string;
        template_body: string;
        template_footer: string;
        use_official_letterhead: boolean;
        template_type: string;
        paper_size: string;
        orientation: string;
    }) => void;
    onPreview?: () => void;
}

// Available block types
const BLOCK_TYPES = [
    { type: 'heading', label: 'Heading', icon: Type, description: 'Judul atau subjudul' },
    { type: 'text', label: 'Text', icon: AlignLeft, description: 'Paragraf teks biasa' },
    { type: 'variable', label: 'Variable', icon: FileText, description: 'Variabel dinamis' },
    { type: 'table', label: 'Table', icon: Table, description: 'Tabel data' },
    { type: 'image', label: 'Image', icon: Image, description: 'Gambar atau logo' },
    { type: 'spacer', label: 'Spacer', icon: Layout, description: 'Ruang kosong' },
    { type: 'divider', label: 'Divider', icon: Layout, description: 'Garis pemisah' },
];

// Generate unique ID
const generateId = () => `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Convert HTML to blocks (simplified)
const htmlToBlocks = (html: string): TemplateBlock[] => {
    const blocks: TemplateBlock[] = [];
    if (!html) return blocks;

    // Simple conversion - in practice you'd want a more sophisticated parser
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    const elements = tempDiv.children;
    for (let i = 0; i < elements.length; i++) {
        const element = elements[i] as HTMLElement;
        const tagName = element.tagName.toLowerCase();

        let block: TemplateBlock;

        if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
            block = {
                id: generateId(),
                type: 'heading',
                content: element.textContent || '',
                properties: {
                    fontSize: tagName === 'h1' ? '24px' : tagName === 'h2' ? '20px' : '18px',
                    fontWeight: 'bold'
                }
            };
        } else if (tagName === 'table') {
            block = {
                id: generateId(),
                type: 'table',
                content: element.outerHTML,
                properties: {}
            };
        } else if (tagName === 'img') {
            block = {
                id: generateId(),
                type: 'image',
                content: '',
                properties: {
                    imageUrl: element.getAttribute('src') || ''
                }
            };
        } else {
            block = {
                id: generateId(),
                type: 'text',
                content: element.textContent || '',
                properties: {}
            };
        }

        blocks.push(block);
    }

    return blocks;
};

// Convert blocks to HTML
const blocksToHtml = (blocks: TemplateBlock[]): string => {
    return blocks.map(block => {
        const style = block.properties.style || {};
        const styleStr = Object.entries(style).map(([key, value]) =>
            `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`
        ).join('; ');

        switch (block.type) {
            case 'heading':
                return `<h2 style="${styleStr}">${block.content}</h2>`;
            case 'text':
                return `<p style="${styleStr}">${block.content}</p>`;
            case 'variable':
                return `<span style="${styleStr}">[${block.properties.variableName || block.content}]</span>`;
            case 'table':
                return block.content;
            case 'image':
                return `<img src="${block.properties.imageUrl}" style="${styleStr}" alt="Template Image" />`;
            case 'spacer':
                return `<div style="height: ${block.properties.size === 'small' ? '10px' : block.properties.size === 'large' ? '40px' : '20px'}; ${styleStr}"></div>`;
            case 'divider':
                return `<hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0; ${styleStr}" />`;
            default:
                return '';
        }
    }).join('\n');
};

export default function TemplateBuilder({
    initialHeader = '',
    initialBody = '',
    initialFooter = '',
    useOfficialLetterhead = true,
    templateType = 'official',
    paperSize = 'A4',
    orientation = 'portrait',
    officialLetterhead = '',
    templateVariables = {},
    onChange,
    onPreview
}: TemplateBuilderProps) {
    // Template settings
    const [useLetterhead, setUseLetterhead] = useState(useOfficialLetterhead);
    const [type, setType] = useState(templateType);
    const [size, setSize] = useState(paperSize);
    const [orient, setOrient] = useState(orientation);

    // Template sections
    const [sections, setSections] = useState<TemplateSection[]>([
        {
            id: 'header',
            name: 'Header',
            blocks: htmlToBlocks(initialHeader),
            enabled: true
        },
        {
            id: 'body',
            name: 'Body',
            blocks: htmlToBlocks(initialBody),
            enabled: true
        },
        {
            id: 'footer',
            name: 'Footer',
            blocks: htmlToBlocks(initialFooter),
            enabled: true
        }
    ]);

    // UI state
    const [activeSection, setActiveSection] = useState('body');
    const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
    const [previewMode, setPreviewMode] = useState(false);


    // Use ref to track if this is initial render
    const isInitialRender = useRef(true);

    // Update parent when template changes - simplified version
    const triggerUpdate = useCallback(() => {
        if (!onChange || isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const headerHtml = useLetterhead ? officialLetterhead : blocksToHtml(sections[0].blocks);
        const bodyHtml = blocksToHtml(sections[1].blocks);
        const footerHtml = blocksToHtml(sections[2].blocks);

        onChange({
            template_header: headerHtml,
            template_body: bodyHtml,
            template_footer: footerHtml,
            use_official_letterhead: useLetterhead,
            template_type: type,
            paper_size: size,
            orientation: orient
        });
    }, [sections, useLetterhead, type, size, orient, officialLetterhead, onChange]);

    // Remove automatic useEffect calls to prevent infinite loops

    // Handle settings changes with debouncing to prevent excessive calls
    const handleTypeChange = (value: string) => {
        setType(value);
        // Use setTimeout to debounce the update call
        setTimeout(() => triggerUpdate(), 100);
    };

    const handleSizeChange = (value: string) => {
        setSize(value);
        setTimeout(() => triggerUpdate(), 100);
    };

    const handleOrientChange = (value: string) => {
        setOrient(value);
        setTimeout(() => triggerUpdate(), 100);
    };

    const handleLetterhsadChange = (checked: boolean) => {
        setUseLetterhead(checked);
        setTimeout(() => triggerUpdate(), 100);
    };

    // Initial sync only - no automatic updates to prevent infinite loops
    useEffect(() => {
        if (!isInitialRender.current) {
            triggerUpdate();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Empty dependency array - runs only once to prevent infinite loops

    // Add new block
    const addBlock = (sectionId: string, blockType: string) => {
        const newBlock: TemplateBlock = {
            id: generateId(),
            type: blockType as TemplateBlock['type'],
            content: blockType === 'heading' ? 'Judul Baru' :
                blockType === 'text' ? 'Teks baru' :
                    blockType === 'variable' ? 'VARIABLE_NAME' : '',
            properties: {}
        };

        setSections(prev => prev.map(section =>
            section.id === sectionId
                ? { ...section, blocks: [...section.blocks, newBlock] }
                : section
        ));

        setSelectedBlock(newBlock.id);
        setTimeout(() => triggerUpdate(), 100);
        toast.success('Block berhasil ditambahkan');
    };

    // Remove block
    const removeBlock = (sectionId: string, blockId: string) => {
        setSections(prev => prev.map(section =>
            section.id === sectionId
                ? { ...section, blocks: section.blocks.filter(block => block.id !== blockId) }
                : section
        ));

        if (selectedBlock === blockId) {
            setSelectedBlock(null);
        }

        setTimeout(() => triggerUpdate(), 100);
        toast.success('Block berhasil dihapus');
    };

    // Update block
    const updateBlock = (sectionId: string, blockId: string, updates: Partial<TemplateBlock>) => {
        setSections(prev => prev.map(section =>
            section.id === sectionId
                ? {
                    ...section,
                    blocks: section.blocks.map(block =>
                        block.id === blockId ? { ...block, ...updates } : block
                    )
                }
                : section
        ));

        setTimeout(() => triggerUpdate(), 100);
    };

    // Handle drag end
    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        const { source, destination } = result;
        const sourceSectionId = source.droppableId;
        const destSectionId = destination.droppableId;

        if (sourceSectionId === destSectionId) {
            // Reorder within same section
            setSections(prev => prev.map(section => {
                if (section.id === sourceSectionId) {
                    const newBlocks = [...section.blocks];
                    const [removed] = newBlocks.splice(source.index, 1);
                    newBlocks.splice(destination.index, 0, removed);
                    return { ...section, blocks: newBlocks };
                }
                return section;
            }));
        } else {
            // Move between sections
            setSections(prev => {
                const newSections = [...prev];
                const sourceSection = newSections.find(s => s.id === sourceSectionId);
                const destSection = newSections.find(s => s.id === destSectionId);

                if (sourceSection && destSection) {
                    const [movedBlock] = sourceSection.blocks.splice(source.index, 1);
                    destSection.blocks.splice(destination.index, 0, movedBlock);
                }

                return newSections;
            });
        }

        setTimeout(() => triggerUpdate(), 100);
    };

    // Toggle section collapse


    // Get current section
    const currentSection = sections.find(s => s.id === activeSection);
    const selectedBlockData = currentSection?.blocks.find(b => b.id === selectedBlock);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="bg-muted/10">
                    <CardTitle className="flex items-center gap-2">
                        <Layout className="h-5 w-5" />
                        Template Builder
                    </CardTitle>
                    <CardDescription>
                        Drag dan drop komponen untuk membangun template surat dengan mudah
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    {/* Template Settings */}
                    <div className="flex gap-4 mb-6 flex-wrap">
                        <div className="space-y-2">
                            <Label>Jenis Template</Label>
                            <Select value={type} onValueChange={handleTypeChange}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Jenis Template" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="official">Resmi</SelectItem>
                                    <SelectItem value="custom">Kustom</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Ukuran Kertas</Label>
                            <Select value={size} onValueChange={handleSizeChange}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Ukuran Kertas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="A4">A4</SelectItem>
                                    <SelectItem value="Letter">Letter</SelectItem>
                                    <SelectItem value="Legal">Legal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Orientasi</Label>
                            <Select value={orient} onValueChange={handleOrientChange}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Orientasi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="portrait">Portrait</SelectItem>
                                    <SelectItem value="landscape">Landscape</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center space-x-2 mt-6">
                            <Checkbox
                                id="use_letterhead"
                                checked={useLetterhead}
                                onCheckedChange={(checked) => handleLetterhsadChange(checked === true)}
                            />
                            <Label htmlFor="use_letterhead">Gunakan Kop Surat Resmi</Label>
                        </div>
                    </div>

                    <Separator className="my-6" />

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Block Types Panel */}
                        <div className="space-y-4">
                            <h3 className="font-medium">Komponen Tersedia</h3>
                            <div className="space-y-2">
                                {BLOCK_TYPES.map((blockType) => (
                                    <Button
                                        key={blockType.type}
                                        variant="outline"
                                        size="sm"
                                        className="w-full justify-start text-left h-auto p-3"
                                        onClick={() => addBlock(activeSection, blockType.type)}
                                    >
                                        <blockType.icon className="h-4 w-4 mr-2 shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium">{blockType.label}</div>
                                            <div className="text-xs text-muted-foreground truncate">
                                                {blockType.description}
                                            </div>
                                        </div>
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Template Builder */}
                        <div className="lg:col-span-2 space-y-4">
                            {/* Section Tabs */}
                            <Tabs value={activeSection} onValueChange={setActiveSection}>
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="header">Header</TabsTrigger>
                                    <TabsTrigger value="body">Body</TabsTrigger>
                                    <TabsTrigger value="footer">Footer</TabsTrigger>
                                </TabsList>

                                {sections.map((section) => (
                                    <TabsContent key={section.id} value={section.id} className="mt-4">
                                        <Card>
                                            <CardHeader className="pb-3">
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-lg">
                                                        {section.name} Section
                                                    </CardTitle>
                                                    <Badge variant="outline">
                                                        {section.blocks.length} blocks
                                                    </Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <DragDropContext onDragEnd={handleDragEnd}>
                                                    <Droppable droppableId={section.id}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.droppableProps}
                                                                className={`min-h-32 p-4 border-2 border-dashed rounded-lg transition-colors ${snapshot.isDraggingOver
                                                                    ? 'border-primary bg-primary/5'
                                                                    : 'border-muted-foreground/25'
                                                                    }`}
                                                            >
                                                                {section.blocks.length === 0 ? (
                                                                    <div className="text-center text-muted-foreground py-8">
                                                                        <Layout className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                                        <p>Drag komponen ke sini atau klik tombol tambah</p>
                                                                    </div>
                                                                ) : (
                                                                    section.blocks.map((block, index) => (
                                                                        <Draggable
                                                                            key={block.id}
                                                                            draggableId={block.id}
                                                                            index={index}
                                                                        >
                                                                            {(provided, snapshot) => (
                                                                                <div
                                                                                    ref={provided.innerRef}
                                                                                    {...provided.draggableProps}
                                                                                    className={`mb-2 p-3 bg-white border rounded-lg hover:border-primary/50 transition-colors cursor-pointer ${selectedBlock === block.id
                                                                                        ? 'border-primary bg-primary/5'
                                                                                        : 'border-border'
                                                                                        } ${snapshot.isDragging ? 'shadow-lg' : ''
                                                                                        }`}
                                                                                    onClick={() => setSelectedBlock(block.id)}
                                                                                >
                                                                                    <div className="flex items-center gap-2">
                                                                                        <div
                                                                                            {...provided.dragHandleProps}
                                                                                            className="cursor-grab active:cursor-grabbing"
                                                                                        >
                                                                                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                                                                                        </div>
                                                                                        <div className="flex-1 min-w-0">
                                                                                            <div className="flex items-center gap-2">
                                                                                                {BLOCK_TYPES.find(t => t.type === block.type)?.icon && (
                                                                                                    React.createElement(
                                                                                                        BLOCK_TYPES.find(t => t.type === block.type)!.icon,
                                                                                                        { className: "h-4 w-4" }
                                                                                                    )
                                                                                                )}
                                                                                                <span className="font-medium text-sm">
                                                                                                    {BLOCK_TYPES.find(t => t.type === block.type)?.label}
                                                                                                </span>
                                                                                            </div>
                                                                                            <p className="text-xs text-muted-foreground truncate">
                                                                                                {block.content || 'Empty block'}
                                                                                            </p>
                                                                                        </div>
                                                                                        <Button
                                                                                            variant="ghost"
                                                                                            size="sm"
                                                                                            onClick={(e) => {
                                                                                                e.stopPropagation();
                                                                                                removeBlock(section.id, block.id);
                                                                                            }}
                                                                                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                                                                        >
                                                                                            <Trash2 className="h-4 w-4" />
                                                                                        </Button>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        </Draggable>
                                                                    ))
                                                                )}
                                                                {provided.placeholder}
                                                            </div>
                                                        )}
                                                    </Droppable>
                                                </DragDropContext>
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </div>

                        {/* Properties Panel */}
                        <div className="space-y-4">
                            <h3 className="font-medium">Properti Block</h3>
                            {selectedBlockData ? (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm">
                                            Edit {BLOCK_TYPES.find(t => t.type === selectedBlockData.type)?.label}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {/* Content Editor */}
                                        {selectedBlockData.type === 'text' || selectedBlockData.type === 'heading' ? (
                                            <div>
                                                <Label>Konten</Label>
                                                <Textarea
                                                    value={selectedBlockData.content}
                                                    onChange={(e) => updateBlock(activeSection, selectedBlockData.id, { content: e.target.value })}
                                                    placeholder="Masukkan teks..."
                                                    rows={3}
                                                />
                                            </div>
                                        ) : selectedBlockData.type === 'variable' ? (
                                            <div>
                                                <Label>Variabel</Label>
                                                <Select
                                                    value={selectedBlockData.properties.variableName || ''}
                                                    onValueChange={(value) => updateBlock(activeSection, selectedBlockData.id, {
                                                        properties: { ...selectedBlockData.properties, variableName: value },
                                                        content: value
                                                    })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Pilih Variabel" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Object.entries(templateVariables).map(([key, desc]) => (
                                                            <SelectItem key={key} value={key}>
                                                                {key} - {desc}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        ) : null}

                                        {/* Style Options */}
                                        <Separator />
                                        <div className="space-y-3">
                                            <Label className="text-sm font-medium">Gaya</Label>

                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <Label className="text-xs">Alignment</Label>
                                                    <Select
                                                        value={selectedBlockData.properties.alignment || 'left'}
                                                        onValueChange={(value) => updateBlock(activeSection, selectedBlockData.id, {
                                                            properties: { ...selectedBlockData.properties, alignment: value as 'left' | 'center' | 'right' }
                                                        })}
                                                    >
                                                        <SelectTrigger className="h-8">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="left">Kiri</SelectItem>
                                                            <SelectItem value="center">Tengah</SelectItem>
                                                            <SelectItem value="right">Kanan</SelectItem>
                                                            <SelectItem value="justify">Justify</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div>
                                                    <Label className="text-xs">Size</Label>
                                                    <Input
                                                        type="text"
                                                        className="h-8"
                                                        placeholder="16px"
                                                        value={selectedBlockData.properties.fontSize || ''}
                                                        onChange={(e) => updateBlock(activeSection, selectedBlockData.id, {
                                                            properties: { ...selectedBlockData.properties, fontSize: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="text-center text-muted-foreground py-8">
                                    <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p>Pilih block untuk mengedit properti</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-between items-center mt-6 pt-6 border-t">
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Reset
                            </Button>
                            <Button variant="outline" size="sm">
                                <Copy className="h-4 w-4 mr-2" />
                                Duplikat
                            </Button>
                        </div>

                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
                                <Eye className="h-4 w-4 mr-2" />
                                {previewMode ? 'Edit' : 'Preview'}
                            </Button>
                            {onPreview && (
                                <Button variant="outline" onClick={onPreview}>
                                    <FileText className="h-4 w-4 mr-2" />
                                    Preview PDF
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Variables Reference */}
            <Card className="bg-muted/10">
                <CardHeader>
                    <CardTitle>Variabel Template</CardTitle>
                    <CardDescription>
                        Variabel yang tersedia untuk digunakan dalam template
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(templateVariables).map(([key, description]) => (
                            <div
                                key={key}
                                className="flex items-center gap-2 bg-muted/20 p-2 rounded-md"
                            >
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <div className="font-mono text-sm font-medium">
                                        [{key}]
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {description}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
