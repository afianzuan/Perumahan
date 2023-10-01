import React, { useState, useCallback } from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult,
} from '@hello-pangea/dnd';
import {
    Plus,
    Eye,
    EyeOff,
    Settings,
    Copy,
    Trash2,
    GripVertical,
    Download,
    Smartphone,
    Tablet,
    Monitor,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { PageSection, ComponentType } from '@/types/page-builder';
import ComponentEditor from './components/advanced-component-editor';
import ComponentPreview from './components/component-preview';
import ComponentLibrary from './components/component-library';
import { toast } from 'sonner';

interface Props {
    sections: PageSection[];
    availableComponents: Record<string, ComponentType>;
    pageType: string;
}

export default function PageBuilderIndex({ sections, availableComponents, pageType }: Props) {
    const [selectedSection, setSelectedSection] = useState<PageSection | null>(null);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [currentSections, setCurrentSections] = useState<PageSection[]>(sections);

    const handleDragEnd = useCallback((result: DropResult) => {
        if (!result.destination) return;

        const items = Array.from(currentSections);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        // Update sort_order
        const updatedItems = items.map((item, index) => ({
            ...item,
            sort_order: index,
        }));

        setCurrentSections(updatedItems);

        // Send update to server
        router.post(route('admin.page-builder.update-order'), {
            sections: updatedItems.map(item => ({
                id: item.id,
                sort_order: item.sort_order,
            })),
        }, {
            preserveState: true,
            onSuccess: () => {
                toast.success('Urutan section berhasil diperbarui');
            },
            onError: () => {
                toast.error('Gagal memperbarui urutan section');
                setCurrentSections(sections); // Revert on error
            },
        });
    }, [currentSections, sections]);

    const handleAddComponent = (componentType: string) => {
        const componentConfig = availableComponents[componentType];
        if (!componentConfig) return;

        // Create default content based on component fields
        const defaultContent: Record<string, unknown> = {};
        if (componentConfig.fields) {
            Object.entries(componentConfig.fields).forEach(([key, field]) => {
                switch (field.type) {
                    case 'text':
                    case 'textarea':
                    case 'url':
                    case 'email':
                        defaultContent[key] = field.default || '';
                        break;
                    case 'number':
                        defaultContent[key] = field.default || 0;
                        break;
                    case 'boolean':
                        defaultContent[key] = field.default || false;
                        break;
                    case 'repeater':
                        defaultContent[key] = [];
                        break;
                    default:
                        defaultContent[key] = field.default || '';
                }
            });
        }

        router.post(route('admin.page-builder.store'), {
            page_type: pageType,
            component_type: componentType,
            content: JSON.stringify(defaultContent),
            sort_order: currentSections.length,
        }, {
            preserveState: true,
            onSuccess: (page) => {
                toast.success('Komponen berhasil ditambahkan');
                setCurrentSections(page.props.sections as PageSection[]);
                setIsLibraryOpen(false);
            },
            onError: () => {
                toast.error('Gagal menambahkan komponen');
            },
        });
    };

    const handleEditSection = (section: PageSection) => {
        setSelectedSection(section);
        setIsEditorOpen(true);
    };

    const handleUpdateSection = (updatedSection: PageSection) => {
        router.put(route('admin.page-builder.update', updatedSection.id), {
            content: JSON.stringify(updatedSection.content),
            styles: JSON.stringify(updatedSection.styles),
            responsive_settings: JSON.stringify(updatedSection.responsive_settings),
            animation_settings: JSON.stringify(updatedSection.animation_settings),
            is_visible: updatedSection.is_visible,
        }, {
            preserveState: true,
            onSuccess: (page) => {
                toast.success('Section berhasil diperbarui');
                setCurrentSections(page.props.sections as PageSection[]);
                setIsEditorOpen(false);
                setSelectedSection(null);
            },
            onError: () => {
                toast.error('Gagal memperbarui section');
            },
        });
    };

    const handleDeleteSection = (section: PageSection) => {
        if (!confirm('Yakin ingin menghapus section ini?')) return;

        router.delete(route('admin.page-builder.destroy', section.id), {
            preserveState: true,
            onSuccess: (page) => {
                toast.success('Section berhasil dihapus');
                setCurrentSections(page.props.sections as PageSection[]);
            },
            onError: () => {
                toast.error('Gagal menghapus section');
            },
        });
    };

    const handleToggleVisibility = (section: PageSection) => {
        router.post(route('admin.page-builder.toggle-visibility', section.id), {}, {
            preserveState: true,
            onSuccess: (page) => {
                toast.success('Visibilitas section berhasil diubah');
                setCurrentSections(page.props.sections as PageSection[]);
            },
            onError: () => {
                toast.error('Gagal mengubah visibilitas section');
            },
        });
    };

    const handleDuplicateSection = (section: PageSection) => {
        router.post(route('admin.page-builder.duplicate', section.id), {}, {
            preserveState: true,
            onSuccess: (page) => {
                toast.success('Section berhasil diduplikasi');
                setCurrentSections(page.props.sections as PageSection[]);
            },
            onError: () => {
                toast.error('Gagal menduplikasi section');
            },
        });
    };

    
    const getPreviewClassName = () => {
        switch (previewMode) {
            case 'mobile':
                return 'max-w-sm mx-auto';
            case 'tablet':
                return 'max-w-2xl mx-auto';
            default:
                return 'w-full';
        }
    };

    return (
        <AppLayout>
            <Head title="Page Builder - Admin" />

            <div className="min-h-screen bg-background">
                {/* Header */}
                <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="flex h-16 items-center px-6">
                        <div className="flex items-center space-x-4">
                            <h1 className="text-2xl font-bold">Page Builder</h1>
                            <Badge variant="secondary">{pageType.toUpperCase()}</Badge>
                        </div>

                        <div className="ml-auto flex items-center space-x-2">
                            {/* Preview Mode Selector */}
                            <div className="flex items-center border rounded-lg p-1">
                                <Button
                                    variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('desktop')}
                                >
                                    <Monitor className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('tablet')}
                                >
                                    <Tablet className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('mobile')}
                                >
                                    <Smartphone className="h-4 w-4" />
                                </Button>
                            </div>

                            <Sheet open={isLibraryOpen} onOpenChange={setIsLibraryOpen}>
                                <SheetTrigger asChild>
                                    <Button>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah Komponen
                                    </Button>
                                </SheetTrigger>
                                <SheetContent className="w-[80vw] sm:w-[900px] max-w-[1000px] p-6">
                                    <SheetHeader className="mb-6">
                                        <SheetTitle>Library Komponen</SheetTitle>
                                        <SheetDescription>
                                            Pilih komponen yang ingin ditambahkan ke halaman
                                        </SheetDescription>
                                    </SheetHeader>
                                    <div className="h-[calc(100vh-8rem)] overflow-y-auto">
                                        <ComponentLibrary
                                            components={availableComponents}
                                            onAddComponent={handleAddComponent}
                                        />
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </div>

                <div className="flex h-[calc(100vh-4rem)]">
                    {/* Sidebar - Section List */}
                    <div className="w-80 border-r bg-muted/50 overflow-y-auto">
                        <div className="p-6">
                            <h3 className="font-semibold mb-4">Sections ({currentSections.length})</h3>

                            <DragDropContext onDragEnd={handleDragEnd}>
                                <Droppable droppableId="sections">
                                    {(provided) => (
                                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                            {currentSections.map((section, index) => (
                                                <Draggable key={section.id} draggableId={section.id.toString()} index={index}>
                                                    {(provided, snapshot) => (
                                                        <Card
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            className={`cursor-pointer transition-colors ${snapshot.isDragging ? 'shadow-lg' : ''
                                                                } ${!section.is_visible ? 'opacity-50' : ''}`}
                                                        >
                                                            <CardContent className="p-3">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center space-x-2">
                                                                        <div {...provided.dragHandleProps}>
                                                                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-medium text-sm">
                                                                                {availableComponents[section.component_type]?.name || section.component_type}
                                                                            </p>
                                                                            <p className="text-xs text-muted-foreground">
                                                                                {section.component_type}
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center space-x-1">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => handleToggleVisibility(section)}
                                                                        >
                                                                            {section.is_visible ? (
                                                                                <Eye className="h-3 w-3" />
                                                                            ) : (
                                                                                <EyeOff className="h-3 w-3" />
                                                                            )}
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => handleEditSection(section)}
                                                                        >
                                                                            <Settings className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => handleDuplicateSection(section)}
                                                                        >
                                                                            <Copy className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => handleDeleteSection(section)}
                                                                        >
                                                                            <Trash2 className="h-3 w-3" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </DragDropContext>

                            {currentSections.length === 0 && (
                                <div className="text-center py-8 text-muted-foreground">
                                    <p>Belum ada section</p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-2"
                                        onClick={() => setIsLibraryOpen(true)}
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah Section Pertama
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Main Preview Area */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-6">
                            <div className={`transition-all duration-300 ${getPreviewClassName()}`}>
                                {currentSections
                                    .filter(section => section.is_visible)
                                    .map((section) => (
                                        <div key={section.id} className="relative group">
                                            <ComponentPreview
                                                section={section}
                                                componentConfig={availableComponents[section.component_type]}
                                                previewMode={previewMode}
                                            />

                                            {/* Hover Actions */}
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <div className="flex space-x-1">
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        onClick={() => handleEditSection(section)}
                                                    >
                                                        <Settings className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        onClick={() => handleDuplicateSection(section)}
                                                    >
                                                        <Copy className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => handleDeleteSection(section)}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                {currentSections.filter(section => section.is_visible).length === 0 && (
                                    <div className="text-center py-16">
                                        <p className="text-muted-foreground mb-4">
                                            Halaman masih kosong. Tambahkan komponen untuk memulai.
                                        </p>
                                        <Button onClick={() => setIsLibraryOpen(true)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Komponen
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Component Editor Sheet */}
                <Sheet open={isEditorOpen} onOpenChange={setIsEditorOpen}>
                    <SheetContent className="w-[90vw] sm:w-[1200px] max-w-[1200px] p-6">
                        <SheetHeader className="mb-6">
                            <SheetTitle>Edit Komponen</SheetTitle>
                            <SheetDescription>
                                Sesuaikan pengaturan dan konten komponen
                            </SheetDescription>
                        </SheetHeader>
                        <div className="h-[calc(100vh-8rem)] overflow-y-auto">
                            {selectedSection && (
                                <ComponentEditor
                                    section={selectedSection}
                                    componentConfig={availableComponents[selectedSection.component_type]}
                                    onSave={handleUpdateSection}
                                    onCancel={() => {
                                        setIsEditorOpen(false);
                                        setSelectedSection(null);
                                    }}
                                />
                            )}
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </AppLayout>
    );
}
