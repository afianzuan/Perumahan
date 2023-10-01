import { Head, usePage } from '@inertiajs/react';
import { ReactNode, useMemo } from 'react';
import { AppConfigs } from '@/types/global';

export interface SEOData {
    title?: string;
    description?: string;
    keywords?: string;
    image?: string;
    url?: string;
    type?: 'website' | 'article' | 'profile';
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
    noindex?: boolean;
    nofollow?: boolean;
    additionalMeta?: Array<{
        name?: string;
        property?: string;
        content: string;
    }>;
    structuredData?: Record<string, unknown>;
}

export interface UseSEOReturn {
    SEOComponent: () => ReactNode;
    generateSEOTags: (data: SEOData) => ReactNode;
}

/**
 * Custom hook for managing SEO meta tags in React components
 * Optimized for Google indexing and Core Web Vitals
 */
export function useSEO(seoData: SEOData = {}): UseSEOReturn {
    const { appConfigs } = usePage<{ appConfigs: AppConfigs }>().props;

    const defaultSEO = useMemo(() => ({
        title: appConfigs?.app_settings?.name || 'Sistem Perumahan',
        description: `Sistem Manajemen Perumahan ${appConfigs?.app_settings?.name || ''} - Solusi digital terpadu untuk administrasi, keuangan, dan komunikasi warga perumahan.`,
        keywords: 'sistem perumahan, manajemen warga, iuran bulanan, pengaduan online, administrasi perumahan',
        image: appConfigs?.logo_url || '/logo.svg',
        url: window.location.href,
        type: 'website' as const,
        author: appConfigs?.organization_info?.name || appConfigs?.app_settings?.name || 'Sistem Perumahan',
    }), [appConfigs]);

    const mergedSEO = useMemo(() => ({
        ...defaultSEO,
        ...seoData,
        title: seoData.title
            ? `${seoData.title} - ${defaultSEO.title}`
            : defaultSEO.title,
        description: cleanDescription(seoData.description || defaultSEO.description),
        image: seoData.image || defaultSEO.image,
        url: seoData.url || defaultSEO.url,
    }), [defaultSEO, seoData]);

    const generateSEOTags = (data: SEOData): ReactNode => {
        const seo = { ...mergedSEO, ...data };
        const robotsContent = getRobotsContent(seo.noindex, seo.nofollow);

        return (
            <Head>
                {/* Basic Meta Tags */}
                <title>{seo.title}</title>
                <meta name="description" content={seo.description} />
                <meta name="keywords" content={seo.keywords} />
                <meta name="author" content={seo.author} />
                <meta name="robots" content={robotsContent} />
                <meta name="googlebot" content={robotsContent} />

                {/* Canonical URL */}
                <link rel="canonical" href={seo.url} />

                {/* Language and Region */}
                <meta name="language" content="Indonesian" />
                <meta name="geo.region" content="ID" />
                <meta name="geo.country" content="Indonesia" />

                {/* Open Graph Meta Tags */}
                <meta property="og:type" content={seo.type} />
                <meta property="og:title" content={seo.title} />
                <meta property="og:description" content={seo.description} />
                <meta property="og:image" content={getAbsoluteUrl(seo.image)} />
                <meta property="og:url" content={seo.url} />
                <meta property="og:site_name" content={defaultSEO.title} />
                <meta property="og:locale" content="id_ID" />

                {/* Article specific OG tags */}
                {seo.type === 'article' && (
                    <>
                        {seo.publishedTime && (
                            <meta property="article:published_time" content={seo.publishedTime} />
                        )}
                        {seo.modifiedTime && (
                            <meta property="article:modified_time" content={seo.modifiedTime} />
                        )}
                        {seo.author && (
                            <meta property="article:author" content={seo.author} />
                        )}
                        {seo.section && (
                            <meta property="article:section" content={seo.section} />
                        )}
                        {seo.tags && seo.tags.map((tag, index) => (
                            <meta key={index} property="article:tag" content={tag} />
                        ))}
                    </>
                )}

                {/* Twitter Card Meta Tags */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={seo.title} />
                <meta name="twitter:description" content={seo.description} />
                <meta name="twitter:image" content={getAbsoluteUrl(seo.image)} />

                {/* Additional Meta Tags */}
                {seo.additionalMeta?.map((meta, index) => (
                    <meta
                        key={index}
                        {...(meta.name ? { name: meta.name } : {})}
                        {...(meta.property ? { property: meta.property } : {})}
                        content={meta.content}
                    />
                ))}

                {/* Structured Data */}
                {seo.structuredData && (
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{
                            __html: JSON.stringify(seo.structuredData)
                        }}
                    />
                )}

                {/* Performance and Core Web Vitals optimizations */}
                <meta name="theme-color" content="#1e40af" />
                <meta name="msapplication-TileColor" content="#1e40af" />
                <meta name="format-detection" content="telephone=no" />

                {/* Preconnect to external domains for performance */}
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link rel="dns-prefetch" href="https://fonts.bunny.net" />
            </Head>
        );
    };

    const SEOComponent = (): ReactNode => generateSEOTags(seoData);

    return {
        SEOComponent,
        generateSEOTags
    };
}

/**
 * Clean and optimize meta description
 */
function cleanDescription(description: string, maxLength: number = 160): string {
    if (!description) return '';

    // Remove HTML tags and normalize whitespace
    const cleaned = description
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    // Truncate if too long, ensuring we don't cut off mid-word
    if (cleaned.length <= maxLength) return cleaned;

    const truncated = cleaned.substring(0, maxLength - 3);
    const lastSpace = truncated.lastIndexOf(' ');

    return (lastSpace > maxLength * 0.8 ? truncated.substring(0, lastSpace) : truncated) + '...';
}

/**
 * Generate robots meta content
 */
function getRobotsContent(noindex?: boolean, nofollow?: boolean): string {
    const robots = [];

    robots.push(noindex ? 'noindex' : 'index');
    robots.push(nofollow ? 'nofollow' : 'follow');
    robots.push('max-snippet:-1');
    robots.push('max-image-preview:large');
    robots.push('max-video-preview:-1');

    return robots.join(', ');
}

/**
 * Convert relative URL to absolute URL
 */
function getAbsoluteUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (url.startsWith('//')) return `https:${url}`;

    const baseUrl = window.location.origin;
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
}

/**
 * Generate structured data for breadcrumbs
 */
export function generateBreadcrumbStructuredData(breadcrumbs: Array<{ title: string; href?: string }>): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': breadcrumbs.map((breadcrumb, index) => ({
            '@type': 'ListItem',
            'position': index + 1,
            'name': breadcrumb.title,
            ...(breadcrumb.href && { 'item': getAbsoluteUrl(breadcrumb.href) })
        }))
    };
}

/**
 * Generate structured data for organization
 */
export function generateOrganizationStructuredData(appConfigs: AppConfigs): Record<string, unknown> {
    const contactInfo = appConfigs?.contact_info as any; // eslint-disable-line @typescript-eslint/no-explicit-any

    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        'name': appConfigs?.app_settings?.name || 'Sistem Perumahan',
        'url': window.location.origin,
        'logo': getAbsoluteUrl(appConfigs?.logo_url || '/logo.svg'),
        'description': `Sistem Manajemen Perumahan ${appConfigs?.app_settings?.name || ''} - Solusi digital terpadu untuk administrasi, keuangan, dan komunikasi warga perumahan.`,
        'address': {
            '@type': 'PostalAddress',
            'streetAddress': appConfigs?.organization_info?.address || '',
            'addressLocality': contactInfo?.city || '',
            'addressRegion': contactInfo?.province || '',
            'postalCode': contactInfo?.postal_code || '',
            'addressCountry': 'ID'
        },
        'contactPoint': {
            '@type': 'ContactPoint',
            'telephone': contactInfo?.phone || '',
            'email': contactInfo?.email || '',
            'contactType': 'customer service',
            'availableLanguage': 'Indonesian'
        }
    };
}

/**
 * SEO-optimized Image component with lazy loading and proper alt text
 */
export interface SEOImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    priority?: boolean;
}

export function SEOImage({ src, alt, width, height, className, priority = false }: SEOImageProps) {
    return (
        <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={className}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            style={{ aspectRatio: width && height ? `${width}/${height}` : undefined }}
        />
    );
}
