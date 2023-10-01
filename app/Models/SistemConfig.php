<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class SistemConfig extends Model
{
    use HasFactory;

    protected $table = 'sistem_config';

    protected $fillable = [
        'config_key',
        'config_value',
        'config_type',
        'deskripsi',
        'is_public',
    ];

    protected $casts = [
        'is_public' => 'boolean',
        'config_value' => 'string',
    ];

    public function getValueAttribute()
    {
        return match ($this->config_type) {
            'boolean' => (bool) $this->config_value,
            'integer' => (int) $this->config_value,
            'json' => json_decode($this->config_value, true),
            default => $this->config_value,
        };
    }

    public function setValueAttribute($value)
    {
        $this->config_value = match ($this->config_type) {
            'boolean' => $value ? '1' : '0',
            'integer' => (string) $value,
            'json' => json_encode($value),
            default => (string) $value,
        };
    }

    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('config_type', $type);
    }

    /**
     * Get configuration value using dot notation for nested JSON values
     * Example: SistemConfig::getConfig('organization_info.name', 'Default Name')
     */
    public static function getConfig($key, $default = null)
    {
        if (str_contains($key, '.')) {
            [$configKey, $nestedKey] = explode('.', $key, 2);

            $config = static::where('config_key', $configKey)->first();
            if (!$config) {
                return $default;
            }

            $value = $config->value;
            if (is_array($value) && isset($value[$nestedKey])) {
                return $value[$nestedKey];
            }

            return $default;
        }

        $config = static::where('config_key', $key)->first();
        return $config ? $config->value : $default;
    }

    /**
     * Set configuration value using dot notation for nested JSON values
     */
    public static function setConfig($key, $value, $description = null)
    {
        if (str_contains($key, '.')) {
            [$configKey, $nestedKey] = explode('.', $key, 2);

            $config = static::firstOrCreate(['config_key' => $configKey], [
                'config_type' => 'json',
                'config_value' => '{}',
                'deskripsi' => $description ?? "Grouped configuration for {$configKey}",
                'is_public' => true,
            ]);

            $currentValue = $config->value ?? [];
            $currentValue[$nestedKey] = $value;
            $config->value = $currentValue;
            $config->save();

            return $config;
        }

        return static::updateOrCreate(
            ['config_key' => $key],
            [
                'config_value' => $value,
                'config_type' => is_array($value) ? 'json' : 'string',
                'deskripsi' => $description ?? "Configuration for {$key}",
                'is_public' => true,
            ]
        );
    }

    /**
     * Get all organization related configurations
     */
    public static function getOrganizationInfo()
    {
        return static::getConfig('organization_info', [
            'name' => 'VILLA WISDORO PERMAI',
            'department' => 'MANAJEMEN PERUMAHAN',
            'sub_department' => 'PENGURUS VILLA WISDORO PERMAI',
        ]);
    }

    /**
     * Get all contact related configurations
     */
    public static function getContactInfo()
    {
        return static::getConfig('contact_info', [
            'address' => 'Villa Wisdoro Permai, Pekanbaru',
            'city' => 'Kota Pekanbaru',
            'province' => 'Provinsi Riau',
            'postal_code' => '28292',
            'email' => 'info@villawisdoropermai.com',
            'phone' => '(0761) 123-4567',
        ]);
    }

    /**
     * Get default signer information
     */
    public static function getSignerInfo()
    {
        return static::getConfig('signer_info', [
            'position' => 'Ketua Pengurus',
            'name' => 'Drs. H. NAMA KETUA, M.Si',
            'nip' => '196512101990031007',
        ]);
    }

    /**
     * Get PDF related settings
     */
    public static function getPdfSettings()
    {
        return static::getConfig('pdf_settings', [
            'watermark_text' => 'VILLA WISDORO PERMAI',
            'footer_text' => 'Dokumen ini telah ditandatangani secara elektronik dan sah tanpa perlu tanda tangan basah sesuai UU No. 11 Tahun 2008 tentang ITE',
        ]);
    }
}
