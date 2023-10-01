import React, { useState, useEffect } from 'react';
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
import { toast } from 'sonner';
import {
    Layout,
    Type,
    File,
    Copy,
    Eye,
    CornerDownRight
} from 'lucide-react';

interface TemplateEditorProps {
    initialHeader?: string;
    initialBody?: string;
    initialFooter?: string;
    useOfficialLetterhead?: boolean;
    templateType?: string;
    paperSize?: string;
    orientation?: string;
    officialLetterhead?: string;
    templateVariables?: Record<string, string>;
    onChange: (values: {
        template_header: string;
        template_body: string;
        template_footer: string;
        use_official_letterhead: boolean;
        template_type: string;
        paper_size: string;
        orientation: string;
    }) => void;
    onPreview: () => void;
}

export default function TemplateEditor({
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
}: TemplateEditorProps) {
    const [activeTab, setActiveTab] = useState('visual');
    const [header, setHeader] = useState(initialHeader);
    const [body, setBody] = useState(initialBody);
    const [footer, setFooter] = useState(initialFooter);
    const [useLetterhead, setUseLetterhead] = useState(useOfficialLetterhead);
    const [type, setType] = useState(templateType);
    const [size, setSize] = useState(paperSize);
    const [orient, setOrient] = useState(orientation);

    // Initialize once with initialValues
    useEffect(() => {
        setHeader(initialHeader);
        setBody(initialBody);
        setFooter(initialFooter);
        setUseLetterhead(useOfficialLetterhead);
        setType(templateType);
        setSize(paperSize);
        setOrient(orientation);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Handle changes
    useEffect(() => {
        onChange({
            template_header: header,
            template_body: body,
            template_footer: footer,
            use_official_letterhead: useLetterhead,
            template_type: type,
            paper_size: size,
            orientation: orient
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [header, body, footer, useLetterhead, type, size, orient]);

    const insertVariable = (variable: string, target: 'header' | 'body' | 'footer') => {
        const placeholder = `[${variable}]`;

        if (target === 'header') {
            setHeader(prev => prev + placeholder);
        } else if (target === 'body') {
            setBody(prev => prev + placeholder);
        } else {
            setFooter(prev => prev + placeholder);
        }

        toast.success(`Variabel ${placeholder} berhasil ditambahkan`);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="bg-muted/10">
                    <CardTitle className="flex items-center gap-2">
                        <File className="h-5 w-5" />
                        Editor Template Surat
                    </CardTitle>
                    <CardDescription>
                        Gunakan editor di bawah untuk membuat atau mengubah template surat
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="flex gap-4 mb-4 flex-wrap">
                        <div className="space-y-2">
                            <Label>Jenis Template</Label>
                            <Select
                                value={type}
                                onValueChange={setType}
                            >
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
                            <Select
                                value={size}
                                onValueChange={setSize}
                            >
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
                            <Select
                                value={orient}
                                onValueChange={setOrient}
                            >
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
                                onCheckedChange={(checked) => setUseLetterhead(!!checked)}
                            />
                            <Label htmlFor="use_letterhead">Gunakan Kop Surat Resmi</Label>
                        </div>
                    </div>

                    <Tabs defaultValue="visual" value={activeTab} onValueChange={setActiveTab} className="mt-6">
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
                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-medium">Kop Surat</h3>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={useLetterhead}
                                            onClick={() => setHeader(officialLetterhead)}
                                        >
                                            <Copy className="h-4 w-4 mr-2" />
                                            Gunakan Kop Default
                                        </Button>
                                    </div>

                                    {useLetterhead ? (
                                        <div
                                            className="p-4 border rounded-md bg-muted/10"
                                            dangerouslySetInnerHTML={{ __html: officialLetterhead }}
                                        />
                                    ) : (
                                        <div className="border rounded-md">
                                            <Textarea
                                                value={header}
                                                onChange={(e) => setHeader(e.target.value)}
                                                placeholder="Masukkan kop surat kustom..."
                                                rows={6}
                                                className="font-mono"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-medium">Isi Surat</h3>
                                        <div className="flex gap-2">
                                            <Select
                                                onValueChange={(value) => insertVariable(value, 'body')}
                                            >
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
                                    </div>

                                    <div className="border rounded-md">
                                        <Textarea
                                            value={body}
                                            onChange={(e) => setBody(e.target.value)}
                                            placeholder="Masukkan isi surat..."
                                            rows={10}
                                            className="font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-medium">Footer Surat</h3>
                                        <div className="flex gap-2">
                                            <Select
                                                onValueChange={(value) => insertVariable(value, 'footer')}
                                            >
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
                                    </div>

                                    <div className="border rounded-md">
                                        <Textarea
                                            value={footer}
                                            onChange={(e) => setFooter(e.target.value)}
                                            placeholder="Masukkan footer surat (tanda tangan, dll)..."
                                            rows={6}
                                            className="font-mono"
                                        />
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="code" className="mt-4">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="header-html">HTML Kop Surat</Label>
                                    <Textarea
                                        id="header-html"
                                        value={header}
                                        onChange={(e) => setHeader(e.target.value)}
                                        placeholder="<div>Kop Surat</div>"
                                        rows={6}
                                        className="font-mono"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="body-html">HTML Isi Surat</Label>
                                    <Textarea
                                        id="body-html"
                                        value={body}
                                        onChange={(e) => setBody(e.target.value)}
                                        placeholder="<div>Isi surat</div>"
                                        rows={10}
                                        className="font-mono"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="footer-html">HTML Footer Surat</Label>
                                    <Textarea
                                        id="footer-html"
                                        value={footer}
                                        onChange={(e) => setFooter(e.target.value)}
                                        placeholder="<div>Footer surat</div>"
                                        rows={6}
                                        className="font-mono"
                                    />
                                </div>
                            </div>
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
