// Responsive Settings
export interface ResponsiveSettings {
    mobile?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
    tablet?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
    desktop?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
}

// Animation Settings
export interface AnimationSettings {
    enabled: boolean;
    type: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'zoomIn' | 'zoomOut' | 'bounce' | 'pulse';
    duration: number; // in milliseconds
    delay: number; // in milliseconds
    easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
    repeat: boolean;
    trigger: 'scroll' | 'click' | 'hover' | 'auto';
}

// Page Builder Types
export interface PageSection {
    id: number;
    page_type: string;
    section_id: string;
    component_type: string;
    content: Record<string, unknown>;
    styles?: Record<string, unknown>;
    sort_order: number;
    is_active: boolean;
    is_visible: boolean;
    responsive_settings?: ResponsiveSettings;
    animation_settings?: AnimationSettings;
    created_at: string;
    updated_at: string;
}

export interface ComponentType {
    name: string;
    description: string;
    icon: string;
    category: string;
    fields?: Record<string, {
        label: string;
        type: string;
        placeholder?: string;
        default?: string | number | boolean | Record<string, unknown> | unknown[];
        options?: string[];
        fields?: Record<string, unknown>;
        required?: boolean;
        description?: string;
    }>;
}

export interface AvailableComponents {
    [key: string]: ComponentType;
}

// Component Content Interfaces
export interface HeroContent {
    title: string;
    subtitle?: string;
    description?: string;
    backgroundImage?: string;
    backgroundVideo?: string;
    backgroundType: 'image' | 'video' | 'gradient' | 'color';
    backgroundColor?: string;
    textColor?: string;
    alignment: 'left' | 'center' | 'right';
    buttons?: Array<{
        text: string;
        url: string;
        style: 'primary' | 'secondary' | 'outline';
        target: '_self' | '_blank';
    }>;
}

export interface TextContent {
    content: string; // Rich text HTML
    alignment: 'left' | 'center' | 'right' | 'justify';
    fontSize: 'small' | 'medium' | 'large' | 'xlarge';
    textColor?: string;
    backgroundColor?: string;
    maxWidth?: number;
}

export interface ImageContent {
    src: string;
    alt: string;
    caption?: string;
    link?: string;
    linkTarget: '_self' | '_blank';
    aspectRatio: 'auto' | '16:9' | '4:3' | '1:1' | '3:2';
    objectFit: 'cover' | 'contain' | 'fill';
    alignment: 'left' | 'center' | 'right';
    width?: number;
    height?: number;
}

export interface GalleryContent {
    images: Array<{
        src: string;
        alt: string;
        caption?: string;
        link?: string;
    }>;
    layout: 'grid' | 'masonry' | 'carousel';
    columns: 2 | 3 | 4 | 5 | 6;
    spacing: 'small' | 'medium' | 'large';
    showCaptions: boolean;
    enableLightbox: boolean;
}

export interface VideoContent {
    type: 'youtube' | 'vimeo' | 'upload' | 'url';
    videoId?: string; // for YouTube/Vimeo
    url?: string; // for direct URL or upload
    title?: string;
    description?: string;
    autoplay: boolean;
    muted: boolean;
    controls: boolean;
    loop: boolean;
    aspectRatio: '16:9' | '4:3' | '1:1';
    poster?: string; // thumbnail image
}

export interface SliderContent {
    slides: Array<{
        type: 'image' | 'content';
        image?: string;
        title?: string;
        subtitle?: string;
        description?: string;
        buttons?: Array<{
            text: string;
            url: string;
            style: 'primary' | 'secondary' | 'outline';
        }>;
        backgroundColor?: string;
        textColor?: string;
    }>;
    autoplay: boolean;
    autoplaySpeed: number; // in seconds
    showDots: boolean;
    showArrows: boolean;
    infinite: boolean;
    slidesToShow: 1 | 2 | 3 | 4;
    adaptiveHeight: boolean;
}

export interface AccordionContent {
    items: Array<{
        title: string;
        content: string; // Rich text HTML
        isOpen?: boolean;
    }>;
    allowMultiple: boolean;
    style: 'default' | 'bordered' | 'minimal';
}

export interface TabsContent {
    tabs: Array<{
        title: string;
        content: string; // Rich text HTML
        icon?: string;
    }>;
    orientation: 'horizontal' | 'vertical';
    style: 'default' | 'pills' | 'underline';
}

export interface CardGridContent {
    cards: Array<{
        title: string;
        description: string;
        image?: string;
        link?: string;
        linkTarget: '_self' | '_blank';
        buttonText?: string;
    }>;
    columns: 1 | 2 | 3 | 4 | 6;
    cardStyle: 'default' | 'bordered' | 'shadow' | 'minimal';
    showImages: boolean;
    imageAspectRatio: '16:9' | '4:3' | '1:1' | '3:2';
}

export interface TestimonialsContent {
    testimonials: Array<{
        content: string;
        author: string;
        position?: string;
        company?: string;
        avatar?: string;
        rating?: number;
    }>;
    layout: 'grid' | 'carousel' | 'single';
    showRating: boolean;
    showAvatars: boolean;
    columns?: 1 | 2 | 3;
}

export interface ContactFormContent {
    title: string;
    description?: string;
    fields: Array<{
        name: string;
        label: string;
        type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox';
        required: boolean;
        placeholder?: string;
        options?: string[]; // for select fields
    }>;
    submitText: string;
    successMessage: string;
    emailTo: string;
    showLabels: boolean;
}

export interface MapContent {
    type: 'google' | 'embed' | 'image';
    address?: string;
    latitude?: number;
    longitude?: number;
    embedCode?: string; // for custom embed
    imageUrl?: string; // for static map image
    zoom: number;
    height: number;
    showMarker: boolean;
    markerTitle?: string;
    style: 'default' | 'satellite' | 'terrain';
}

export interface StatsContent {
    stats: Array<{
        value: string | number;
        label: string;
        description?: string;
        icon?: string;
        suffix?: string;
        prefix?: string;
    }>;
    layout: 'horizontal' | 'grid';
    columns: 2 | 3 | 4 | 5 | 6;
    animateNumbers: boolean;
    showIcons: boolean;
}

export interface CTAContent {
    title: string;
    subtitle?: string;
    description?: string;
    backgroundImage?: string;
    backgroundColor?: string;
    textColor?: string;
    buttons: Array<{
        text: string;
        url: string;
        style: 'primary' | 'secondary' | 'outline';
        size: 'small' | 'medium' | 'large';
        target: '_self' | '_blank';
    }>;
    alignment: 'left' | 'center' | 'right';
}

export interface SpacerContent {
    height: number; // in pixels
    backgroundColor?: string;
}

export interface DividerContent {
    style: 'solid' | 'dashed' | 'dotted' | 'double';
    color?: string;
    thickness: number;
    width: number; // percentage
    alignment: 'left' | 'center' | 'right';
    marginTop: number;
    marginBottom: number;
}

// Style Configuration
export interface SectionStyles {
    padding?: {
        top: number;
        bottom: number;
        left: number;
        right: number;
    };
    margin?: {
        top: number;
        bottom: number;
    };
    backgroundColor?: string;
    backgroundImage?: string;
    backgroundPosition?: string;
    backgroundSize?: 'cover' | 'contain' | 'auto';
    backgroundRepeat?: 'repeat' | 'no-repeat' | 'repeat-x' | 'repeat-y';
    borderRadius?: number;
    border?: {
        width: number;
        style: 'solid' | 'dashed' | 'dotted';
        color: string;
    };
    shadow?: {
        enabled: boolean;
        blur: number;
        color: string;
        offsetX: number;
        offsetY: number;
    };
    customCSS?: string;
}

// Responsive Settings
export interface ResponsiveSettings {
    mobile?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
    tablet?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
    desktop?: {
        hidden?: boolean;
        styles?: Partial<SectionStyles>;
        content?: Partial<Record<string, unknown>>;
    };
}

// Animation Settings
export interface AnimationSettings {
    enabled: boolean;
    type: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'zoomIn' | 'zoomOut' | 'bounce' | 'pulse';
    duration: number; // in milliseconds
    delay: number; // in milliseconds
    easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
    repeat: boolean;
    trigger: 'scroll' | 'click' | 'hover' | 'auto';
}

// Page Builder Form Data
export interface PageSectionFormData {
    page_type: string;
    component_type: string;
    content: Record<string, unknown>;
    styles?: SectionStyles;
    sort_order: number;
    responsive_settings?: ResponsiveSettings;
    animation_settings?: AnimationSettings;
    is_active: boolean;
    is_visible: boolean;
}

// Drag and Drop
export interface DragItem {
    id: string;
    type: 'component' | 'section';
    componentType?: string;
    sectionId?: string;
}

export interface DropResult {
    draggableId: string;
    type: string;
    source: {
        droppableId: string;
        index: number;
    };
    destination?: {
        droppableId: string;
        index: number;
    };
}

// Content Union Type
export type ComponentContent =
    | HeroContent
    | TextContent
    | ImageContent
    | GalleryContent
    | VideoContent
    | SliderContent
    | AccordionContent
    | TabsContent
    | CardGridContent
    | TestimonialsContent
    | ContactFormContent
    | MapContent
    | StatsContent
    | CTAContent
    | SpacerContent
    | DividerContent;
