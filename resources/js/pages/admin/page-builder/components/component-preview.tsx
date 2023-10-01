import React from 'react';
import { PageSection, ComponentType } from '@/types/page-builder';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Image, Type, Grid, Video, Map, FileText, Layout, Users, Mail } from 'lucide-react';

// Type guard helpers
const isString = (value: unknown): value is string => typeof value === 'string';
const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

interface ComponentPreviewProps {
    section: PageSection;
    componentConfig?: ComponentType;
    previewMode?: 'desktop' | 'tablet' | 'mobile';
    onClick?: () => void;
}

const getComponentIcon = (componentType: string) => {
    switch (componentType) {
        case 'hero':
            return <Layout className="w-4 h-4" />;
        case 'text':
            return <Type className="w-4 h-4" />;
        case 'image':
            return <Image className="w-4 h-4" />;
        case 'video':
            return <Video className="w-4 h-4" />;
        case 'gallery':
            return <Grid className="w-4 h-4" />;
        case 'slider':
            return <Play className="w-4 h-4" />;
        case 'map':
            return <Map className="w-4 h-4" />;
        case 'contact_form':
            return <Mail className="w-4 h-4" />;
        case 'testimonials':
            return <Users className="w-4 h-4" />;
        case 'card_grid':
            return <Grid className="w-4 h-4" />;
        default:
            return <FileText className="w-4 h-4" />;
    }
};

const renderPreviewContent = (section: PageSection) => {
    const { component_type, content } = section;

    switch (component_type) {
        case 'hero':
            return (
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg text-center">
                    <h1 className="text-2xl font-bold mb-2">{isString(content.title) ? content.title : 'Hero Title'}</h1>
                    {isString(content.subtitle) && <p className="text-lg opacity-90 mb-4">{content.subtitle}</p>}
                    {isString(content.description) && <p className="opacity-80 mb-4">{content.description}</p>}
                    {isArray(content.buttons) && content.buttons.length > 0 && (
                        <div className="flex gap-2 justify-center">
                            {(content.buttons as Array<{ text: string; url: string; style: string; target: string }>).map((button, index: number) => (
                                <Button key={index} variant="secondary" size="sm">
                                    {isString(button.text) ? button.text : 'Button'}
                                </Button>
                            ))}
                        </div>
                    )}
                </div>
            );

        case 'text':
            return (
                <div className="prose prose-sm max-w-none">
                    {isString(content.content) ? (
                        <div dangerouslySetInnerHTML={{ __html: content.content }} />
                    ) : (
                        <p className="text-muted-foreground">Lorem ipsum dolor sit amet, consectetur adipiscing elit...</p>
                    )}
                </div>
            );

        case 'image':
            return (
                <div className="text-center">
                    {isString(content.src) ? (
                        <img
                            src={content.src}
                            alt={isString(content.alt) ? content.alt : 'Image'}
                            className="max-w-full h-32 object-cover rounded-lg mx-auto"
                        />
                    ) : (
                        <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center">
                            <Image className="w-8 h-8 text-gray-400" />
                        </div>
                    )}
                    {isString(content.caption) && (
                        <p className="text-sm text-muted-foreground mt-2">{content.caption}</p>
                    )}
                </div>
            );

        case 'video':
            return (
                <div className="text-center">
                    {isString(content.url) ? (
                        <div className="bg-black rounded-lg aspect-video flex items-center justify-center">
                            <Play className="w-12 h-12 text-white" />
                        </div>
                    ) : (
                        <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center">
                            <Video className="w-8 h-8 text-gray-400" />
                        </div>
                    )}
                    {isString(content.title) && (
                        <h3 className="font-semibold mt-2">{content.title}</h3>
                    )}
                    {isString(content.description) && (
                        <p className="text-sm text-muted-foreground mt-1">{content.description}</p>
                    )}
                </div>
            );

        case 'gallery':
            return (
                <div className="grid grid-cols-3 gap-2">
                    {content.images && Array.isArray(content.images) && content.images.length > 0 ? (
                        (content.images as Array<{ src: string; alt: string; caption?: string }>).slice(0, 6).map((image, index: number) => (
                            <div key={index} className="aspect-square bg-gray-100 rounded overflow-hidden">
                                {image.src ? (
                                    <img src={image.src} alt={image.alt || ''} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Image className="w-6 h-6 text-gray-400" />
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="aspect-square bg-gray-100 rounded flex items-center justify-center">
                                <Image className="w-6 h-6 text-gray-400" />
                            </div>
                        ))
                    )}
                </div>
            );

        case 'card_grid':
            return (
                <div className="grid grid-cols-2 gap-3">
                    {content.cards && Array.isArray(content.cards) && content.cards.length > 0 ? (
                        (content.cards as Array<{ title: string; description: string; image?: string }>).slice(0, 4).map((card, index: number) => (
                            <div key={index} className="border rounded-lg p-3">
                                {card.image && (
                                    <div className="w-full h-20 bg-gray-100 rounded mb-2"></div>
                                )}
                                <h4 className="font-semibold text-sm">{card.title || 'Card Title'}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-2">{card.description || 'Card description...'}</p>
                            </div>
                        ))
                    ) : (
                        Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="border rounded-lg p-3">
                                <div className="w-full h-20 bg-gray-100 rounded mb-2"></div>
                                <h4 className="font-semibold text-sm">Card Title</h4>
                                <p className="text-xs text-muted-foreground">Card description...</p>
                            </div>
                        ))
                    )}
                </div>
            );

        case 'testimonials':
            return (
                <div className="space-y-3">
                    {content.testimonials && Array.isArray(content.testimonials) && content.testimonials.length > 0 ? (
                        (content.testimonials as Array<{ content: string; author: string; position?: string }>).slice(0, 2).map((testimonial, index: number) => (
                            <div key={index} className="border rounded-lg p-3">
                                <p className="text-sm italic mb-2">"{testimonial.content || 'Great testimonial...'}"</p>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                        <Users className="w-4 h-4 text-gray-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{testimonial.author || 'Author Name'}</p>
                                        {testimonial.position && (
                                            <p className="text-xs text-muted-foreground">{testimonial.position}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="border rounded-lg p-3">
                            <p className="text-sm italic mb-2">"Great testimonial content here..."</p>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                    <Users className="w-4 h-4 text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Author Name</p>
                                    <p className="text-xs text-muted-foreground">Position</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            );

        case 'contact_form':
            return (
                <div className="space-y-3">
                    <h3 className="font-semibold">{isString(content.title) ? content.title : 'Contact Form'}</h3>
                    <div className="space-y-2">
                        <div className="h-8 bg-gray-100 rounded"></div>
                        <div className="h-8 bg-gray-100 rounded"></div>
                        <div className="h-20 bg-gray-100 rounded"></div>
                        <Button size="sm" className="w-full">
                            {isString(content.submitText) ? content.submitText : 'Submit'}
                        </Button>
                    </div>
                </div>
            );

        case 'map':
            return (
                <div className="bg-green-100 h-32 rounded-lg flex items-center justify-center">
                    <Map className="w-8 h-8 text-green-600" />
                    <span className="ml-2 text-green-700">
                        {isString(content.address) ? content.address : 'Map Location'}
                    </span>
                </div>
            );

        case 'slider':
            return (
                <div className="relative bg-gray-100 h-32 rounded-lg flex items-center justify-center">
                    <Play className="w-8 h-8 text-gray-400" />
                    <span className="ml-2 text-gray-600">
                        Slider ({isArray(content.slides) ? content.slides.length : 0} slides)
                    </span>
                </div>
            );

        case 'accordion':
            return (
                <div className="space-y-2">
                    {content.items && Array.isArray(content.items) && content.items.length > 0 ? (
                        (content.items as Array<{ title: string; content: string }>).slice(0, 3).map((item, index: number) => (
                            <div key={index} className="border rounded p-2">
                                <div className="font-medium text-sm">{item.title || 'Accordion Item'}</div>
                            </div>
                        ))
                    ) : (
                        Array.from({ length: 3 }).map((_, index) => (
                            <div key={index} className="border rounded p-2">
                                <div className="font-medium text-sm">Accordion Item {index + 1}</div>
                            </div>
                        ))
                    )}
                </div>
            );

        case 'tabs':
            return (
                <div className="space-y-2">
                    <div className="flex gap-2">
                        {content.tabs && Array.isArray(content.tabs) && content.tabs.length > 0 ? (
                            (content.tabs as Array<{ title: string; content: string }>).slice(0, 3).map((tab, index: number) => (
                                <div key={index} className="px-3 py-1 bg-gray-100 rounded text-sm">
                                    {tab.title || `Tab ${index + 1}`}
                                </div>
                            ))
                        ) : (
                            Array.from({ length: 3 }).map((_, index) => (
                                <div key={index} className="px-3 py-1 bg-gray-100 rounded text-sm">
                                    Tab {index + 1}
                                </div>
                            ))
                        )}
                    </div>
                    <div className="border rounded p-3 h-16 bg-gray-50">
                        <p className="text-sm text-muted-foreground">Tab content...</p>
                    </div>
                </div>
            );

        default:
            return (
                <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Unknown component: {component_type}</p>
                </div>
            );
    }
};

export default function ComponentPreview({ section, componentConfig, previewMode = 'desktop', onClick }: ComponentPreviewProps) {
    const componentIcon = getComponentIcon(section.component_type);

    // Apply preview mode styling
    const previewClassName = previewMode === 'mobile' ? 'max-w-sm' :
        previewMode === 'tablet' ? 'max-w-md' :
            'max-w-full';

    const handleClick = () => {
        if (onClick) {
            onClick();
        }
    };

    return (
        <Card
            className={`cursor-pointer transition-all hover:shadow-md ${!section.is_visible ? 'opacity-50' : ''} ${previewClassName}`}
            onClick={handleClick}
        >
            <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        {componentIcon}
                        <span className="font-medium text-sm capitalize">
                            {componentConfig?.name || section.component_type.replace('_', ' ')}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Badge variant={section.is_visible ? "default" : "secondary"} className="text-xs">
                            {section.is_visible ? "Visible" : "Hidden"}
                        </Badge>
                        {componentConfig?.category && (
                            <Badge variant="outline" className="text-xs">
                                {componentConfig.category}
                            </Badge>
                        )}
                    </div>
                </div>

                <div className="preview-content">
                    {renderPreviewContent(section)}
                </div>

                <div className="mt-3 text-xs text-muted-foreground text-center">
                    ID: {section.section_id} • Order: {section.sort_order}
                </div>
            </CardContent>
        </Card>
    );
}
