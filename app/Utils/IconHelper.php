<?php

namespace App\Utils;

use Intervention\Image\ImageManagerStatic as Image;
use Illuminate\Support\Facades\Log;
use Exception;

class IconHelper
{
    /**
     * Convert an image file to ICO format
     *
     * @param string $sourcePath
     * @param string $destinationPath
     * @param array $sizes
     * @return bool
     */
    public static function convertToIco($sourcePath, $destinationPath, $sizes = [16, 32, 48])
    {
        try {
            // Check if source file exists
            if (!file_exists($sourcePath)) {
                return false;
            }

            // For now, just copy the file if it's already ICO
            $extension = pathinfo($sourcePath, PATHINFO_EXTENSION);
            if (strtolower($extension) === 'ico') {
                return copy($sourcePath, $destinationPath);
            }

            // If it's PNG, copy it as is for favicon
            if (strtolower($extension) === 'png') {
                return copy($sourcePath, $destinationPath);
            }

            return false;
        } catch (Exception $e) {
            Log::error('Icon conversion failed: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Validate if file is a valid icon format
     *
     * @param string $filePath
     * @param string $type
     * @return bool
     */
    public static function validateIcon($filePath, $type = 'favicon')
    {
        if (!file_exists($filePath)) {
            return false;
        }

        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $fileSize = filesize($filePath);

        switch ($type) {
            case 'favicon':
                return in_array($extension, ['ico', 'png']) && $fileSize <= (1024 * 1024); // 1MB
            case 'apple_touch_icon':
                return $extension === 'png' && $fileSize <= (1024 * 1024); // 1MB
            default:
                return in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp']) && $fileSize <= (2048 * 1024); // 2MB
        }
    }

    /**
     * Get optimal favicon path for browser compatibility
     *
     * @param string $uploadedPath
     * @return array
     */
    public static function prepareFaviconPaths($uploadedPath)
    {
        $paths = [];
        $extension = strtolower(pathinfo($uploadedPath, PATHINFO_EXTENSION));

        if ($extension === 'ico') {
            $paths['favicon'] = $uploadedPath;
            $paths['icon'] = $uploadedPath;
        } elseif ($extension === 'png') {
            $paths['favicon'] = $uploadedPath;
            $paths['icon'] = $uploadedPath;
        }

        return $paths;
    }
}
