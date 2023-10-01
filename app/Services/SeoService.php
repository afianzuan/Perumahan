<?php

namespace App\Services;

use App\Models\SistemConfig;
use Illuminate\Support\Facades\URL;

class SeoService
{
    /**
     * Get default SEO meta data for the application
     */
    public static function getDefaultSeoData(): array
    {
        $appName = SistemConfig::getConfig('app_settings.name', config('app.name'));
        $organizationInfo = SistemConfig::getOrganizationInfo();
        $contactInfo = SistemConfig::getContactInfo();

        return [
            'title' => $appName,
            'description' => "Sistem Manajemen Perumahan {$appName} - Solusi digital terpadu untuk administrasi, keuangan, dan komunikasi warga perumahan.",
            'keywords' => 'sistem perumahan, manajemen warga, iuran bulanan, pengaduan online, administrasi perumahan, ' . strtolower($appName),
            'author' => $organizationInfo['name'] ?? $appName,
            'robots' => 'index,follow',
            'canonical' => URL::current(),
            'og_type' => 'website',
            'og_site_name' => $appName,
            'twitter_card' => 'summary_large_image',
            'language' => 'id',
            'region' => 'ID',
            'organization' => [
                'name' => $organizationInfo['name'] ?? $appName,
                'address' => $contactInfo['address'] ?? '',
                'city' => $contactInfo['city'] ?? '',
                'province' => $contactInfo['province'] ?? '',
                'postal_code' => $contactInfo['postal_code'] ?? '',
                'phone' => $contactInfo['phone'] ?? '',
                'email' => $contactInfo['email'] ?? '',
            ]
        ];
    }

    /**
     * Generate page-specific SEO data
     */
    public static function generatePageSeo(string $title = null, string $description = null, array $options = []): array
    {
        $defaultData = self::getDefaultSeoData();
        $appName = $defaultData['title'];

        $seoData = array_merge($defaultData, [
            'title' => $title ? "{$title} - {$appName}" : $appName,
            'description' => $description ?? $defaultData['description'],
        ], $options);

        // Ensure canonical URL is set
        if (!isset($seoData['canonical'])) {
            $seoData['canonical'] = URL::current();
        }

        // Set OG and Twitter meta
        $seoData['og_title'] = $seoData['title'];
        $seoData['og_description'] = $seoData['description'];
        $seoData['og_url'] = $seoData['canonical'];
        $seoData['twitter_title'] = $seoData['title'];
        $seoData['twitter_description'] = $seoData['description'];

        // Add image if not set
        if (!isset($seoData['og_image'])) {
            $logoUrl = AppLogoService::getMainLogoUrl();
            if ($logoUrl && !str_starts_with($logoUrl, '/')) {
                $seoData['og_image'] = URL::to($logoUrl);
                $seoData['twitter_image'] = $seoData['og_image'];
            }
        }

        return $seoData;
    }

    /**
     * Generate structured data for organization
     */
    public static function getOrganizationStructuredData(): array
    {
        $defaultData = self::getDefaultSeoData();
        $organization = $defaultData['organization'];

        return [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $organization['name'],
            'url' => config('app.url'),
            'logo' => URL::to(AppLogoService::getMainLogoUrl()),
            'description' => $defaultData['description'],
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => $organization['address'],
                'addressLocality' => $organization['city'],
                'addressRegion' => $organization['province'],
                'postalCode' => $organization['postal_code'],
                'addressCountry' => 'ID'
            ],
            'contactPoint' => [
                '@type' => 'ContactPoint',
                'telephone' => $organization['phone'],
                'email' => $organization['email'],
                'contactType' => 'customer service',
                'availableLanguage' => 'Indonesian'
            ],
            'sameAs' => [
                // Add social media URLs if available
            ]
        ];
    }

    /**
     * Generate breadcrumb structured data
     */
    public static function getBreadcrumbStructuredData(array $breadcrumbs): array
    {
        $items = [];

        foreach ($breadcrumbs as $index => $breadcrumb) {
            $items[] = [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'name' => $breadcrumb['title'],
                'item' => isset($breadcrumb['href']) ? URL::to($breadcrumb['href']) : null
            ];
        }

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items
        ];
    }

    /**
     * Generate website structured data
     */
    public static function getWebsiteStructuredData(): array
    {
        $appName = SistemConfig::getConfig('app_settings.name', config('app.name'));

        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => $appName,
            'url' => config('app.url'),
            'description' => self::getDefaultSeoData()['description'],
            'potentialAction' => [
                '@type' => 'SearchAction',
                'target' => [
                    '@type' => 'EntryPoint',
                    'urlTemplate' => config('app.url') . '/search?q={search_term_string}'
                ],
                'query-input' => 'required name=search_term_string'
            ]
        ];
    }

    /**
     * Clean and validate meta description
     */
    public static function cleanDescription(string $description, int $maxLength = 160): string
    {
        // Remove HTML tags and extra whitespace
        $description = strip_tags($description);
        $description = preg_replace('/\s+/', ' ', $description);
        $description = trim($description);

        // Truncate if too long
        if (strlen($description) > $maxLength) {
            $description = substr($description, 0, $maxLength - 3) . '...';
        }

        return $description;
    }

    /**
     * Generate keywords from text content
     */
    public static function generateKeywords(string $content, array $additionalKeywords = []): string
    {
        $defaultKeywords = self::getDefaultSeoData()['keywords'];

        // Extract meaningful words from content
        $words = str_word_count(strtolower(strip_tags($content)), 1);
        $words = array_filter($words, function ($word) {
            return strlen($word) > 3; // Only words longer than 3 characters
        });

        $contentKeywords = array_slice(array_unique($words), 0, 10);
        $allKeywords = array_merge(explode(', ', $defaultKeywords), $additionalKeywords, $contentKeywords);

        return implode(', ', array_unique($allKeywords));
    }
}
