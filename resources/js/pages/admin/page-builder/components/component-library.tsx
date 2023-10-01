import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Layout,
    Type,
    Image,
    Video,
    Grid,
    Play,
    Map,
    Mail,
    Users,
    FileText,
    ChevronDown,
    Search,
    Plus
} from 'lucide-react';
import { ComponentType } from '@/types/page-builder';

interface ComponentLibraryProps {
    components: Record<string, ComponentType>;
    onAddComponent: (componentType: string) => void;
}

const getComponentIcon = (componentType: string) => {
    switch (componentType) {
        case 'hero':
            return <Layout className="w-5 h-5" />;
        case 'text':
            return <Type className="w-5 h-5" />;
        case 'image':
            return <Image className="w-5 h-5" />;
        case 'video':
            return <Video className="w-5 h-5" />;
        case 'gallery':
            return <Grid className="w-5 h-5" />;
        case 'slider':
            return <Play className="w-5 h-5" />;
        case 'map':
            return <Map className="w-5 h-5" />;
        case 'contact_form':
            return <Mail className="w-5 h-5" />;
        case 'testimonials':
            return <Users className="w-5 h-5" />;
        case 'card_grid':
            return <Grid className="w-5 h-5" />;
        case 'accordion':
            return <ChevronDown className="w-5 h-5" />;
        case 'tabs':
            return <FileText className="w-5 h-5" />;
        default:
            return <FileText className="w-5 h-5" />;
    }
};

const getComponentCategory = (componentType: string) => {
    switch (componentType) {
        case 'hero':
            return 'Layout';
        case 'text':
        case 'image':
        case 'video':
            return 'Content';
        case 'gallery':
        case 'slider':
        case 'card_grid':
            return 'Media';
        case 'accordion':
        case 'tabs':
            return 'Interactive';
        case 'contact_form':
            return 'Forms';
        case 'testimonials':
            return 'Social';
        case 'map':
            return 'Embed';
        default:
            return 'Other';
    }
};

const categories = ['All', 'Layout', 'Content', 'Media', 'Interactive', 'Forms', 'Social', 'Embed', 'Other'];

export default function ComponentLibrary({ components, onAddComponent }: ComponentLibraryProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const filteredComponents = Object.entries(components).filter(([key, component]) => {
        const comp = component as ComponentType;
        const matchesSearch =
            comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            comp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            key.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === 'All' ||
            getComponentCategory(key) === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const handleAddComponent = (componentType: string) => {
        onAddComponent(componentType);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-4">
                <div>
                    <h3 className="text-lg font-semibold">Component Library</h3>
                    <p className="text-sm text-muted-foreground">
                        Pilih komponen untuk ditambahkan ke halaman
                    </p>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Cari komponen..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                        <Badge
                            key={category}
                            variant={selectedCategory === category ? "default" : "secondary"}
                            className="cursor-pointer"
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Components Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                {filteredComponents.length > 0 ? (
                    filteredComponents.map(([key, component]) => (
                        <Card key={key} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {getComponentIcon(key)}
                                        <CardTitle className="text-sm">{(component as ComponentType).name}</CardTitle>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {getComponentCategory(key)}
                                    </Badge>
                                </div>
                                <CardDescription className="text-xs">
                                    {(component as ComponentType).description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <Button
                                    size="sm"
                                    className="w-full"
                                    onClick={() => handleAddComponent(key)}
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Tambah Komponen
                                </Button>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                        <FileText className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm">Tidak ada komponen yang ditemukan</p>
                        <p className="text-xs">Coba ubah kata kunci pencarian atau kategori</p>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">Quick Add</h4>
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddComponent('hero')}
                        className="justify-start"
                    >
                        <Layout className="w-4 h-4 mr-2" />
                        Hero Section
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddComponent('text')}
                        className="justify-start"
                    >
                        <Type className="w-4 h-4 mr-2" />
                        Text Block
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddComponent('image')}
                        className="justify-start"
                    >
                        <Image className="w-4 h-4 mr-2" />
                        Image
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddComponent('card_grid')}
                        className="justify-start"
                    >
                        <Grid className="w-4 h-4 mr-2" />
                        Card Grid
                    </Button>
                </div>
            </div>
        </div>
    );
}
