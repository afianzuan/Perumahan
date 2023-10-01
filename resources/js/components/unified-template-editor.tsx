import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult,
} from '@hello-pangea/dnd';
import { toast } from 'sonner';
import {
    Layout,
    Type,
    File,
    Eye,
    CornerDownRight,
    Trash2,
    GripVertical,
    AlignLeft,
    Image,
    Table,
    ListOrdered,
    Heading
} from 'lucide-react';

interface BlockContent {
    id: string;
    type: 'paragraph' | 'heading' | 'list' | 'image' | 'table' | 'variable';
    content: string;
    level?: number; // For headings (h1, h2, etc.)
    variableName?: string; // For variable type
}

interface TemplateData {
    template_header: string;
    template_body: string;
    template_footer: string;
    use_official_letterhead: boolean;
    template_type: string;
    paper_size: string;
    orientation: string;
    use_watermark?: boolean;
}

interface UnifiedTemplateEditorProps {
    initialHeader?: string;
    initialBody?: string;
    initialFooter?: string;
    useOfficialLetterhead?: boolean;
    templateType?: string;
    paperSize?: string;
    orientation?: string;
    officialLetterhead?: string;
    templateVariables?: Record<string, string>;
    useWatermark?: boolean;
    onChange: (values: TemplateData) => void;
    onPreview: () => void;
}

// Generate a unique ID for blocks
const generateId = () => `block_${Math.random().toString(36).substr(2, 9)}`;

// Convert HTML content to blocks
const htmlToBlocks = (html: string): BlockContent[] => {
    if (!html) return [];

    const blocks: BlockContent[] = [];
    const paragraphs = html.split(/\n+/);

    paragraphs.forEach((p) => {
        if (p.trim()) {
            blocks.push({
                id: generateId(),
                type: 'paragraph',
                content: p.trim()
            });
        }
    });

    return blocks;
};

// Convert blocks to HTML
const blocksToHtml = (blocks: BlockContent[]): string => {
    return blocks.map(block => {
        switch (block.type) {
            case 'heading': {
                const hLevel = block.level || 1;
                return `<h${hLevel}>${block.content}</h${hLevel}>`;
            }
            case 'paragraph':
                return `<p>${block.content}</p>`;
            case 'list':
                return `<ul><li>${block.content}</li></ul>`;
            case 'table':
                return `<table><tr><td>${block.content}</td></tr></table>`;
            case 'image':
                return `<img src="${block.content}" alt="Image" />`;
            case 'variable':
                return `[${block.variableName}]`;
            default:
                return `<p>${block.content}</p>`;
        }
    }).join('\n');
};

export default function UnifiedTemplateEditor({
    initialHeader = '',
    initialBody = '',
    initialFooter = '',
    useOfficialLetterhead = true,
    templateType = 'official',
    paperSize = 'A4',
    orientation = 'portrait',
    officialLetterhead = '',
    templateVariables = {},
    useWatermark = true,
    onChange,
    onPreview
}: UnifiedTemplateEditorProps) {
    const [activeTab, setActiveTab] = useState('visual');
    const [activeSection, setActiveSection] = useState('body'); // header, body, footer

    const [headerBlocks, setHeaderBlocks] = useState<BlockContent[]>(htmlToBlocks(initialHeader));
    const [bodyBlocks, setBodyBlocks] = useState<BlockContent[]>(htmlToBlocks(initialBody));
    const [footerBlocks, setFooterBlocks] = useState<BlockContent[]>(htmlToBlocks(initialFooter));

    const [htmlHeader, setHtmlHeader] = useState(initialHeader);
    const [htmlBody, setHtmlBody] = useState(initialBody);
    const [htmlFooter, setHtmlFooter] = useState(initialFooter);

    const [useLetterhead, setUseLetterhead] = useState(useOfficialLetterhead);
    const [type, setType] = useState(templateType);
    const [size, setSize] = useState(paperSize);
    const [orient, setOrient] = useState(orientation);
    const [watermark, setWatermark] = useState(useWatermark);

    // Trigger onChange with current values
    const triggerOnChange = useCallback(() => {
        const header = activeTab === 'visual' ? blocksToHtml(headerBlocks) : htmlHeader;
        const body = activeTab === 'visual' ? blocksToHtml(bodyBlocks) : htmlBody;
        const footer = activeTab === 'visual' ? blocksToHtml(footerBlocks) : htmlFooter;

        onChange({
            template_header: header,
            template_body: body,
            template_footer: footer,
            use_official_letterhead: useLetterhead,
            template_type: type,
            paper_size: size,
            orientation: orient,
            use_watermark: watermark
        });
    }, [
        activeTab, headerBlocks, bodyBlocks, footerBlocks,
        htmlHeader, htmlBody, htmlFooter, useLetterhead,
        type, size, orient, watermark, onChange
    ]);

    // Handle drag and drop
    const handleDragEnd = (result: DropResult) => {
        const { destination, source } = result;

        if (!destination) return;

        const sourceBlocks = getBlocksForSection(activeSection);
        const newBlocks = Array.from(sourceBlocks);
        const [removed] = newBlocks.splice(source.index, 1);
        newBlocks.splice(destination.index, 0, removed);

        updateBlocksForSection(activeSection, newBlocks);
        triggerOnChange();
    };

    const getBlocksForSection = (section: string): BlockContent[] => {
        switch (section) {
            case 'header': return headerBlocks;
            case 'footer': return footerBlocks;
            default: return bodyBlocks;
        }
    };

    const updateBlocksForSection = (section: string, blocks: BlockContent[]) => {
        switch (section) {
            case 'header':
                setHeaderBlocks(blocks);
                break;
            case 'footer':
                setFooterBlocks(blocks);
                break;
            default:
                setBodyBlocks(blocks);
                break;
        }
    };

    const addBlock = (section: string, type: BlockContent['type']) => {
        const newBlock: BlockContent = {
            id: generateId(),
            type,
            content: type === 'variable' ? '' : 'Teks baru...',
            variableName: type === 'variable' ? 'nama' : undefined,
            level: type === 'heading' ? 1 : undefined
        };

        const currentBlocks = getBlocksForSection(section);
        const newBlocks = [...currentBlocks, newBlock];
        updateBlocksForSection(section, newBlocks);
        triggerOnChange();
    };

    const updateBlock = (section: string, id: string, content: string) => {
        const currentBlocks = getBlocksForSection(section);
        const newBlocks = currentBlocks.map(block =>
            block.id === id ? { ...block, content } : block
        );
        updateBlocksForSection(section, newBlocks);
        triggerOnChange();
    };

    const deleteBlock = (section: string, id: string) => {
        const currentBlocks = getBlocksForSection(section);
        const newBlocks = currentBlocks.filter(block => block.id !== id);
        updateBlocksForSection(section, newBlocks);
        triggerOnChange();
    };

    const changeBlockType = (section: string, id: string, newType: BlockContent['type']) => {
        const currentBlocks = getBlocksForSection(section);
        const newBlocks = currentBlocks.map(block =>
            block.id === id ? { ...block, type: newType } : block
        );
        updateBlocksForSection(section, newBlocks);
        triggerOnChange();
    };

    const insertVariable = (variable: string, target: 'header' | 'body' | 'footer') => {
        addBlock(target, 'variable');
        const currentBlocks = getBlocksForSection(target);
        const lastBlock = currentBlocks[currentBlocks.length - 1];
        if (lastBlock) {
            const newBlocks = currentBlocks.map(block =>
                block.id === lastBlock.id ? { ...block, variableName: variable, content: `[${variable}]` } : block
            );
            updateBlocksForSection(target, newBlocks);
            triggerOnChange();
        }

        toast.success(`Variabel [${variable}] berhasil ditambahkan`);
    };

    const handleSettingsChange = (field: string, value: string | boolean) => {
        switch (field) {
            case 'use_official_letterhead':
                setUseLetterhead(value as boolean);
                break;
            case 'template_type':
                setType(value as string);
                break;
            case 'paper_size':
                setSize(value as string);
                break;
            case 'orientation':
                setOrient(value as string);
                break;
        }

        // Delay the onChange trigger slightly to ensure state is updated
        setTimeout(triggerOnChange, 0);
    };

    const handleHtmlChange = (section: string, value: string) => {
        switch (section) {
            case 'header':
                setHtmlHeader(value);
                break;
            case 'body':
                setHtmlBody(value);
                break;
            case 'footer':
                setHtmlFooter(value);
                break;
        }

        setTimeout(triggerOnChange, 0);
    };

    const renderBlockIcon = (type: BlockContent['type']) => {
        switch (type) {
            case 'heading': return <Heading className="h-4 w-4" />;
            case 'paragraph': return <AlignLeft className="h-4 w-4" />;
            case 'list': return <ListOrdered className="h-4 w-4" />;
            case 'table': return <Table className="h-4 w-4" />;
            case 'image': return <Image className="h-4 w-4" />;
            case 'variable': return <CornerDownRight className="h-4 w-4" />;
            default: return <Type className="h-4 w-4" />;
        }
    };

    const renderVisualEditor = () => (
        <div className="space-y-6">
            <div className="flex gap-4 mb-4 flex-wrap">
                <div className="space-y-2">
                    <Label>Jenis Template</Label>
                    <Select value={type} onValueChange={(value) => handleSettingsChange('template_type', value)}>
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
                    <Select value={size} onValueChange={(value) => handleSettingsChange('paper_size', value)}>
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
                    <Select value={orient} onValueChange={(value) => handleSettingsChange('orientation', value)}>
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
                        onCheckedChange={(checked) => handleSettingsChange('use_official_letterhead', !!checked)}
                    />
                    <Label htmlFor="use_letterhead">Gunakan Kop Surat Resmi</Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="use_watermark"
                        checked={watermark}
                        onCheckedChange={(checked) => {
                            setWatermark(!!checked);
                            setTimeout(triggerOnChange, 0);
                        }}
                    />
                    <Label htmlFor="use_watermark">Gunakan Watermark Logo</Label>
                </div>

                {/* Official Letterhead Preview */}
                {useLetterhead && officialLetterhead && (
                    <div className="mt-4 p-4 border rounded-lg bg-gray-50">
                        <h4 className="text-sm font-medium mb-2">Preview Kop Surat Resmi:</h4>
                        <div
                            className="prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{ __html: officialLetterhead }}
                        />
                    </div>
                )}
            </div>

            {/* Section Selector */}
            <div className="flex gap-2 mb-4">
                <Button
                    type="button"
                    variant={activeSection === 'header' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('header')}
                >
                    Kop Surat
                </Button>
                <Button
                    type="button"
                    variant={activeSection === 'body' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('body')}
                >
                    Isi Surat
                </Button>
                <Button
                    type="button"
                    variant={activeSection === 'footer' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('footer')}
                >
                    Footer
                </Button>
            </div>

            {/* Add Block Buttons */}
            <div className="flex gap-2 mb-4 flex-wrap">
                <Button type="button" size="sm" variant="outline" onClick={() => addBlock(activeSection, 'paragraph')}>
                    <AlignLeft className="h-4 w-4 mr-2" />
                    Paragraf
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => addBlock(activeSection, 'heading')}>
                    <Heading className="h-4 w-4 mr-2" />
                    Judul
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => addBlock(activeSection, 'list')}>
                    <ListOrdered className="h-4 w-4 mr-2" />
                    List
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => addBlock(activeSection, 'table')}>
                    <Table className="h-4 w-4 mr-2" />
                    Tabel
                </Button>
                <Select onValueChange={(value) => insertVariable(value, activeSection as 'header' | 'body' | 'footer')}>
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Tambah Variabel" />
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

            {/* Drag and Drop Area */}
            {activeSection === 'header' && useLetterhead && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700">
                        <Eye className="h-4 w-4" />
                        <span className="text-sm font-medium">
                            Kop surat resmi akan digunakan. Konten di bawah ini hanya akan muncul jika kop surat resmi dinonaktifkan.
                        </span>
                    </div>
                </div>
            )}

            <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId={activeSection}>
                    {(provided, snapshot) => (
                        <div
                            {...provided.droppableProps}
                            ref={provided.innerRef}
                            className={`min-h-[200px] p-4 border-2 border-dashed rounded-lg ${snapshot.isDraggingOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                                } ${activeSection === 'header' && useLetterhead ? 'opacity-50' : ''}`}
                        >
                            {getBlocksForSection(activeSection).map((block, index) => (
                                <Draggable key={block.id} draggableId={block.id} index={index}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            className={`mb-4 p-3 bg-white border rounded-lg shadow-sm ${snapshot.isDragging ? 'shadow-lg' : ''
                                                }`}
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <div {...provided.dragHandleProps}>
                                                    <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                                                </div>
                                                {renderBlockIcon(block.type)}
                                                <Select
                                                    value={block.type}
                                                    onValueChange={(value) => changeBlockType(activeSection, block.id, value as BlockContent['type'])}
                                                >
                                                    <SelectTrigger className="w-[120px] h-8">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="paragraph">Paragraf</SelectItem>
                                                        <SelectItem value="heading">Judul</SelectItem>
                                                        <SelectItem value="list">List</SelectItem>
                                                        <SelectItem value="table">Tabel</SelectItem>
                                                        <SelectItem value="image">Gambar</SelectItem>
                                                        <SelectItem value="variable">Variabel</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => deleteBlock(activeSection, block.id)}
                                                    className="ml-auto"
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </div>

                                            {block.type === 'variable' ? (
                                                <div className="space-y-2">
                                                    <Select
                                                        value={block.variableName}
                                                        onValueChange={(value) => {
                                                            const currentBlocks = getBlocksForSection(activeSection);
                                                            const newBlocks = currentBlocks.map(b =>
                                                                b.id === block.id ? { ...b, variableName: value, content: `[${value}]` } : b
                                                            );
                                                            updateBlocksForSection(activeSection, newBlocks);
                                                            triggerOnChange();
                                                        }}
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
                                                    <div className="text-sm text-gray-600 p-2 bg-gray-50 rounded">
                                                        Preview: [{block.variableName}]
                                                    </div>
                                                </div>
                                            ) : (
                                                <Textarea
                                                    value={block.content}
                                                    onChange={(e) => updateBlock(activeSection, block.id, e.target.value)}
                                                    placeholder="Masukkan konten..."
                                                    rows={block.type === 'heading' ? 1 : 3}
                                                    className="text-sm"
                                                />
                                            )}
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}

                            {getBlocksForSection(activeSection).length === 0 && (
                                <div className="text-center text-gray-500 py-8">
                                    <Layout className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p>Seret blok ke sini atau klik tombol di atas untuk menambah konten</p>
                                </div>
                            )}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    );

    const renderCodeEditor = () => (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="header-html">HTML Kop Surat</Label>
                <Textarea
                    id="header-html"
                    value={htmlHeader}
                    onChange={(e) => handleHtmlChange('header', e.target.value)}
                    placeholder="<div>Kop Surat</div>"
                    rows={6}
                    className="font-mono"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="body-html">HTML Isi Surat</Label>
                <Textarea
                    id="body-html"
                    value={htmlBody}
                    onChange={(e) => handleHtmlChange('body', e.target.value)}
                    placeholder="<div>Isi surat</div>"
                    rows={10}
                    className="font-mono"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="footer-html">HTML Footer Surat</Label>
                <Textarea
                    id="footer-html"
                    value={htmlFooter}
                    onChange={(e) => handleHtmlChange('footer', e.target.value)}
                    placeholder="<div>Footer surat</div>"
                    rows={6}
                    className="font-mono"
                />
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="bg-muted/10">
                    <CardTitle className="flex items-center gap-2">
                        <File className="h-5 w-5" />
                        Template Editor Surat
                    </CardTitle>
                    <CardDescription>
                        Gunakan editor drag-and-drop atau mode HTML untuk membuat template surat
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <Tabs defaultValue="visual" value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="visual" className="flex items-center gap-1">
                                <Layout className="h-4 w-4" />
                                Visual Editor
                            </TabsTrigger>
                            <TabsTrigger value="code" className="flex items-center gap-1">
                                <Type className="h-4 w-4" />
                                HTML Editor
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="visual" className="mt-4">
                            {renderVisualEditor()}
                        </TabsContent>

                        <TabsContent value="code" className="mt-4">
                            {renderCodeEditor()}
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end mt-4">
                        <Button
                            type="button"
                            onClick={onPreview}
                            variant="outline"
                        >
                            <Eye className="h-4 w-4 mr-2" />
                            Preview Template
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-muted/10">
                <CardHeader>
                    <CardTitle>Variabel Template</CardTitle>
                    <CardDescription>
                        Gunakan variabel di bawah ini dalam template surat Anda
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(templateVariables).map(([key, description]) => (
                            <div
                                key={key}
                                className="flex items-center gap-2 bg-muted/20 p-2 rounded-md"
                            >
                                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-mono text-sm">[{key}]</p>
                                    <p className="text-xs text-muted-foreground">{description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
