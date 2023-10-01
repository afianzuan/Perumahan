<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class LandingPageContent extends Model
{
    protected $fillable = [
        'key',
        'type',
        'value',
        'description',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Get content value with proper casting based on type
     */
    protected function value(): Attribute
    {
        return Attribute::make(
            get: function (string $value) {
                return match ($this->type) {
                    'json' => $this->parseJsonValue($value),
                    'number' => (int) $value,
                    'boolean' => (bool) $value,
                    default => $value,
                };
            },
            set: function ($value) {
                return match ($this->type) {
                    'json' => json_encode($value),
                    default => (string) $value,
                };
            }
        );
    }

    /**
     * Parse JSON value, handling double-encoded JSON
     */
    private function parseJsonValue(string $value)
    {
        // First attempt to decode
        $decoded = json_decode($value, true);

        // If it's still a string, try to decode again (double-encoded case)
        if (is_string($decoded)) {
            $doubleDecoded = json_decode($decoded, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                return $doubleDecoded;
            }
        }

        // Return the first decode result or empty array if null
        return $decoded ?? [];
    }

    /**
     * Scope untuk mendapatkan content yang aktif
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Get content by key
     */
    public static function getByKey(string $key, $default = null)
    {
        $content = static::active()->where('key', $key)->first();
        return $content ? $content->value : $default;
    }

    /**
     * Set content by key
     */
    public static function setByKey(string $key, $value, string $type = 'text', string $description = null): self
    {
        return static::updateOrCreate(
            ['key' => $key],
            [
                'value' => $value,
                'type' => $type,
                'description' => $description,
                'is_active' => true,
            ]
        );
    }
}
