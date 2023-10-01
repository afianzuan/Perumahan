<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SistemConfig;
use App\Utils\IconHelper;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SistemConfigController extends Controller
{
    public function index(): Response
    {
        $configs = SistemConfig::orderBy('config_key')->get();

        return Inertia::render('admin/sistem-config/index', [
            'configs' => $configs,
        ]);
    }

    public function updateBatch(Request $request)
    {
        // Get all config keys from database
        $configKeys = SistemConfig::pluck('config_key')->toArray();

        // Validate only existing config keys
        $rules = [];
        foreach ($configKeys as $key) {
            $rules[$key] = 'nullable';
        }

        // Add validation for file uploads
        $rules['logo_upload'] = 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048';
        $rules['watermark_upload'] = 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048';

        $validated = $request->validate($rules);

        // Handle file uploads first
        $uploadedFiles = [];

        // Handle logo upload
        if ($request->hasFile('logo_upload')) {
            $file = $request->file('logo_upload');
            $fileName = time() . '_logo.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('uploads', $fileName, 'public');
            $uploadedFiles['app_logo_path'] = '/storage/' . $path;
        }

        // Handle watermark upload
        if ($request->hasFile('watermark_upload')) {
            $file = $request->file('watermark_upload');
            $fileName = time() . '_watermark.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('uploads', $fileName, 'public');
            $uploadedFiles['watermark_logo_path'] = '/storage/' . $path;
        }

        // Update each config
        foreach ($validated as $key => $value) {
            if (in_array($key, $configKeys)) {
                $config = SistemConfig::where('config_key', $key)->first();

                if ($config) {
                    // Handle different config types
                    if ($config->config_type === 'json') {
                        // Parse existing JSON data
                        $jsonData = json_decode($config->config_value ?? '{}', true) ?: [];

                        // Update with new values
                        if (is_array($value)) {
                            $jsonData = array_merge($jsonData, $value);
                        }

                        // Update with uploaded file paths
                        if ($key === 'app_settings' && isset($uploadedFiles['app_logo_path'])) {
                            $jsonData['logo'] = $uploadedFiles['app_logo_path'];
                        }

                        if ($key === 'pdf_settings' && isset($uploadedFiles['watermark_logo_path'])) {
                            $jsonData['watermark_logo'] = $uploadedFiles['watermark_logo_path'];
                        }

                        $config->config_value = json_encode($jsonData);
                    } elseif ($config->config_type === 'boolean') {
                        // Convert boolean to string for storage
                        $config->config_value = $value ? '1' : '0';
                    } else {
                        // For string and text types
                        $config->config_value = (string) $value;
                    }

                    $config->save();
                }
            }
        }

        return redirect()->back()->with('success', 'Konfigurasi berhasil diperbarui.');
    }

    public function uploadFile(Request $request)
    {
        $field = $request->input('field');

        // Different validation rules based on field type
        $rules = [
            'group' => 'required|string',
            'field' => 'required|string',
        ];

        // Set file validation based on field type
        if ($field === 'favicon') {
            $rules['file'] = 'required|mimes:ico,png|max:1024'; // Favicon can be ICO or PNG, smaller size
        } elseif ($field === 'apple_touch_icon') {
            $rules['file'] = 'required|image|mimes:png|max:1024'; // Apple touch icon should be PNG
        } else {
            $rules['file'] = 'required|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048'; // Regular images
        }

        $request->validate($rules);

        try {
            $file = $request->file('file');
            $group = $request->input('group');

            // Additional validation using helper
            if (!IconHelper::validateIcon($file->getPathname(), $field)) {
                return response()->json([
                    'success' => false,
                    'message' => 'File tidak memenuhi persyaratan untuk ' . $field
                ], 422);
            }

            // Create uploads directory if it doesn't exist
            $uploadPath = public_path('uploads');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0755, true);
            }

            // Generate appropriate filename with correct extension
            $originalExtension = $file->getClientOriginalExtension();
            $fileName = time() . '_' . $field . '.' . $originalExtension;

            // Move file to uploads directory
            $file->move($uploadPath, $fileName);
            $filePath = '/uploads/' . $fileName;

            // Special handling for favicon and apple touch icon
            if ($field === 'favicon') {
                // Copy to root public directory for direct browser access
                $rootFaviconPath = public_path('favicon.' . $originalExtension);
                copy(public_path('uploads/' . $fileName), $rootFaviconPath);

                // Also create favicon.ico if it's a PNG
                if ($originalExtension === 'png') {
                    $rootIcoPath = public_path('favicon.ico');
                    copy(public_path('uploads/' . $fileName), $rootIcoPath);
                }
            } elseif ($field === 'apple_touch_icon') {
                // Copy to root public directory as apple-touch-icon.png
                $rootApplePath = public_path('apple-touch-icon.png');
                copy(public_path('uploads/' . $fileName), $rootApplePath);
            }

            // Update the configuration in database
            $config = SistemConfig::where('config_key', $group)->first();
            if ($config && $config->config_type === 'json') {
                $currentValue = json_decode($config->config_value, true) ?? [];
                $currentValue[$field] = $filePath;
                $config->config_value = json_encode($currentValue);
                $config->save();
            }

            return response()->json([
                'success' => true,
                'path' => $filePath,
                'message' => 'File berhasil diupload dan dikonfigurasi'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Upload gagal: ' . $e->getMessage()
            ], 500);
        }
    }
}
