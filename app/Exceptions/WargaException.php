<?php

namespace App\Exceptions;

use Exception;

class WargaException extends Exception
{
    /**
     * Error when trying to delete kepala keluarga with active members
     */
    public static function cannotDeleteKepalaKeluarga(): self
    {
        return new self('Tidak dapat menghapus kepala keluarga yang masih memiliki anggota keluarga aktif.');
    }

    /**
     * Error when warga not found
     */
    public static function notFound(): self
    {
        return new self('Data warga tidak ditemukan.');
    }

    /**
     * Error when NIK already exists
     */
    public static function nikAlreadyExists(): self
    {
        return new self('NIK sudah terdaftar dalam sistem.');
    }

    /**
     * Error when import fails
     */
    public static function importFailed(string $message = ''): self
    {
        return new self('Gagal mengimpor data warga.' . ($message ? ' ' . $message : ''));
    }

    /**
     * Error when export fails
     */
    public static function exportFailed(string $message = ''): self
    {
        return new self('Gagal mengekspor data warga.' . ($message ? ' ' . $message : ''));
    }
}
