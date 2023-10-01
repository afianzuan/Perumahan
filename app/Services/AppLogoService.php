<?php

namespace App\Services;

use App\Models\SistemConfig;
use Illuminate\Support\Facades\Storage;

class AppLogoService
{
    /**
     * Get the application logo URL
     *
     * @param string $type Type of logo (main, icon, favicon, apple_touch_icon)
     * @return string
     */
    public static function getLogoUrl($type = 'main'): string
    {
        $defaultLogos = [
            'main' => '/logo.svg',
            'icon' => '/logo.svg', // Use main logo for icon as well
            'favicon' => '/favicon.ico',
            'apple_touch_icon' => '/apple-touch-icon.png'
        ];

        $configKeys = [
            'main' => 'app_settings.logo',
            'icon' => 'app_settings.logo', // Use main logo for icon as well
            'favicon' => 'app_settings.favicon',
            'apple_touch_icon' => 'app_settings.apple_touch_icon'
        ];

        $configKey = $configKeys[$type] ?? $configKeys['main'];
        $defaultLogo = $defaultLogos[$type] ?? $defaultLogos['main'];

        $logoPath = SistemConfig::getConfig($configKey, $defaultLogo);

        // Ensure the path starts with /
        if (!str_starts_with($logoPath, '/')) {
            $logoPath = '/' . $logoPath;
        }

        // Check if file exists, otherwise return default
        if ($logoPath !== $defaultLogo && !file_exists(public_path($logoPath))) {
            return $defaultLogo;
        }

        return $logoPath;
    }

    /**
     * Get favicon URL
     *
     * @return string
     */
    public static function getFaviconUrl(): string
    {
        return self::getLogoUrl('favicon');
    }

    /**
     * Get main application logo URL
     *
     * @return string
     */
    public static function getMainLogoUrl(): string
    {
        return self::getLogoUrl('main');
    }

    /**
     * Get icon logo URL (for smaller spaces)
     *
     * @return string
     */
    public static function getIconLogoUrl(): string
    {
        return self::getLogoUrl('icon');
    }

    /**
     * Get logo as base64 for PDFs
     *
     * @param string $type
     * @return string|null
     */
    public static function getLogoBase64($type = 'main'): ?string
    {
        $logoPath = self::getLogoUrl($type);
        $fullPath = public_path($logoPath);

        if (!file_exists($fullPath)) {
            return null;
        }

        $imageData = file_get_contents($fullPath);
        $mimeType = mime_content_type($fullPath);

        return 'data:' . $mimeType . ';base64,' . base64_encode($imageData);
    }

    /**
     * Check if custom logo is set
     *
     * @param string $type
     * @return bool
     */
    public static function hasCustomLogo($type = 'main'): bool
    {
        $configKeys = [
            'main' => 'app_settings.logo',
            'icon' => 'app_settings.icon_logo',
            'favicon' => 'app_settings.favicon',
            'apple_touch_icon' => 'app_settings.apple_touch_icon'
        ];

        $configKey = $configKeys[$type] ?? $configKeys['main'];
        $logoPath = SistemConfig::getConfig($configKey);

        return !empty($logoPath);
    }
}
