import React from 'react';
import { useSEO, SEOData, generateBreadcrumbStructuredData, generateOrganizationStructuredData } from '@/hooks/use-seo';
import { usePage } from '@inertiajs/react';
import { AppConfigs } from '@/types/global';
import { BreadcrumbItem } from '@/types';

interface SEOWrapperProps {
    title?: string;
    description?: string;
    keywords?: string;
    image?: string;
    type?: 'website' | 'article' | 'profile';
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
    noindex?: boolean;
    nofollow?: boolean;
    breadcrumbs?: BreadcrumbItem[];
    structuredData?: Record<string, unknown>;
    children?: React.ReactNode;
}

/**
 * SEO Wrapper Component
 * Provides comprehensive SEO optimization for any page
 * Usage: Wrap your page content with this component
 */
export function SEOWrapper({
    title,
    description,
    keywords,
    image,
    type = 'website',
    publishedTime,
    modifiedTime,
    author,
    section,
    tags,
    noindex = false,
    nofollow = false,
    breadcrumbs,
    structuredData,
    children
}: SEOWrapperProps) {
    const seoData: SEOData = {
        title,
        description,
        keywords,
        image,
        type,
        publishedTime,
        modifiedTime,
        author,
        section,
        tags,
        noindex,
        nofollow,
        structuredData: structuredData || (breadcrumbs ? generateBreadcrumbStructuredData(breadcrumbs) : undefined),
    };

    const { SEOComponent } = useSEO(seoData);

    return (
        <>
            <SEOComponent />
            {children}
        </>
    );
}

/**
 * Article SEO Component
 * Specialized SEO component for article/blog pages
 */
interface ArticleSEOProps {
    title: string;
    description: string;
    author: string;
    publishedTime: string;
    modifiedTime?: string;
    section?: string;
    tags?: string[];
    image?: string;
    breadcrumbs?: BreadcrumbItem[];
}

export function ArticleSEO({
    title,
    description,
    author,
    publishedTime,
    modifiedTime,
    section,
    tags,
    image,
    breadcrumbs
}: ArticleSEOProps) {
    return (
        <SEOWrapper
            title={title}
            description={description}
            author={author}
            publishedTime={publishedTime}
            modifiedTime={modifiedTime}
            section={section}
            tags={tags}
            image={image}
            type="article"
            breadcrumbs={breadcrumbs}
        />
    );
}

/**
 * Landing Page SEO Component
 * Specialized SEO component for landing/home pages
 */
interface LandingPageSEOProps {
    title?: string;
    description?: string;
    keywords?: string;
    image?: string;
}

export function LandingPageSEO({
    title,
    description,
    keywords,
    image
}: LandingPageSEOProps) {
    const { appConfigs } = usePage<{ appConfigs: AppConfigs }>().props;

    // Generate comprehensive organization structured data
    const organizationData = generateOrganizationStructuredData(appConfigs);

    return (
        <SEOWrapper
            title={title}
            description={description}
            keywords={keywords}
            image={image}
            type="website"
            structuredData={organizationData}
        />
    );
}

/**
 * Error Page SEO Component
 * SEO component for error pages (404, 500, etc.)
 */
interface ErrorPageSEOProps {
    errorCode: number;
    errorMessage?: string;
}

export function ErrorPageSEO({ errorCode, errorMessage }: ErrorPageSEOProps) {
    const title = `Error ${errorCode}`;
    const description = errorMessage || getDefaultErrorMessage(errorCode);

    return (
        <SEOWrapper
            title={title}
            description={description}
            noindex={true}
            nofollow={true}
        />
    );
}

/**
 * Get default error message based on error code
 */
function getDefaultErrorMessage(errorCode: number): string {
    switch (errorCode) {
        case 404:
            return 'Halaman yang Anda cari tidak ditemukan. Silakan periksa URL atau kembali ke halaman utama.';
        case 403:
            return 'Anda tidak memiliki izin untuk mengakses halaman ini.';
        case 500:
            return 'Terjadi kesalahan internal server. Silakan coba lagi nanti.';
        default:
            return `Terjadi kesalahan ${errorCode}. Silakan hubungi administrator jika masalah berlanjut.`;
    }
}

/**
 * Performance Optimization Component
 * Provides performance hints for Core Web Vitals
 */
export function PerformanceOptimizer() {
    React.useEffect(() => {
        // Preload critical resources
        const criticalResources = [
            '/favicon.ico',
            '/logo.svg'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.endsWith('.svg') ? 'image' : 'fetch';
            document.head.appendChild(link);
        });

        // Optimize images loading
        if ('loading' in HTMLImageElement.prototype) {
            const images = document.querySelectorAll('img[data-src]');
            images.forEach(img => {
                const imageEl = img as HTMLImageElement;
                imageEl.src = imageEl.dataset.src!;
                imageEl.removeAttribute('data-src');
            });
        }

        // Optimize Core Web Vitals
        // Note: Install web-vitals package for Core Web Vitals monitoring
        // npm install web-vitals
        /*
        if ('web-vitals' in window) {
            import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
                getCLS(console.log);
                getFID(console.log);
                getFCP(console.log);
                getLCP(console.log);
                getTTFB(console.log);
            });
        }
        */
    }, []);

    return null;
}

export default SEOWrapper;
