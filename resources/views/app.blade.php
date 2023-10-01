<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- SEO Meta Tags --}}
    @php
        $seoData = \App\Services\SeoService::getDefaultSeoData();
        $appName = $seoData['title'];
        $appDescription = $seoData['description'];
        $organizationData = \App\Services\SeoService::getOrganizationStructuredData();
        $websiteData = \App\Services\SeoService::getWebsiteStructuredData();
    @endphp

    <title inertia>{{ $appName }}</title>
    <meta name="description" content="{{ $appDescription }}">
    <meta name="keywords" content="{{ $seoData['keywords'] }}">
    <meta name="author" content="{{ $seoData['author'] }}">
    <meta name="robots" content="{{ $seoData['robots'] }}">
    <meta name="googlebot" content="{{ $seoData['robots'] }}">

    {{-- Language and Region --}}
    <meta name="language" content="Indonesian">
    <meta name="geo.region" content="ID">
    <meta name="geo.country" content="Indonesia">

    {{-- Open Graph Meta Tags --}}
    <meta property="og:type" content="{{ $seoData['og_type'] }}">
    <meta property="og:title" content="{{ $appName }}">
    <meta property="og:description" content="{{ $appDescription }}">
    <meta property="og:site_name" content="{{ $seoData['og_site_name'] }}">
    <meta property="og:locale" content="id_ID">
    <meta property="og:url" content="{{ config('app.url') }}">

    {{-- Twitter Card Meta Tags --}}
    <meta name="twitter:card" content="{{ $seoData['twitter_card'] }}">
    <meta name="twitter:title" content="{{ $appName }}">
    <meta name="twitter:description" content="{{ $appDescription }}">

    {{-- Performance and Core Web Vitals optimizations --}}
    <meta name="theme-color" content="#1e40af">
    <meta name="msapplication-TileColor" content="#1e40af">
    <meta name="format-detection" content="telephone=no">

    {{-- Inline script to detect system dark mode preference and apply it immediately --}}
    <script>
        (function() {
            const appearance = '{{ $appearance ?? 'system' }}';

            if (appearance === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                if (prefersDark) {
                    document.documentElement.classList.add('dark');
                }
            }
        })();
    </script>

    {{-- Inline style to set the HTML background color based on our theme in app.css --}}
    <style>
        html {
            background-color: oklch(1 0 0);
        }

        html.dark {
            background-color: oklch(0.145 0 0);
        }
    </style>

    {{-- Dynamic favicon based on app settings --}}
    @php
        $faviconUrl = \App\Services\AppLogoService::getFaviconUrl();
        $iconUrl = \App\Services\AppLogoService::getIconLogoUrl();
        $appleIconUrl = \App\Services\AppLogoService::getLogoUrl('apple_touch_icon') ?: '/apple-touch-icon.png';
        $logoUrl = \App\Services\AppLogoService::getMainLogoUrl();
    @endphp

    <link rel="icon" href="{{ $faviconUrl }}" sizes="any">
    <link rel="icon" href="{{ $iconUrl }}" type="image/svg+xml">
    <link rel="apple-touch-icon" href="{{ $appleIconUrl }}">
    <link rel="canonical" href="{{ url()->current() }}">

    {{-- OG and Twitter Images --}}
    @if ($logoUrl)
        <meta property="og:image" content="{{ url($logoUrl) }}">
        <meta name="twitter:image" content="{{ url($logoUrl) }}">
    @endif

    {{-- Preconnect for performance --}}
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link rel="dns-prefetch" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

    {{-- Structured Data --}}
    <script type="application/ld+json">
        {!! json_encode($organizationData, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}
    </script>
    <script type="application/ld+json">
        {!! json_encode($websiteData, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}
    </script>

    @routes
    @viteReactRefresh
    @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
    @inertiaHead
</head>

<body class="font-sans antialiased">
    @inertia
</body>

</html>
