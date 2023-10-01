<?php

namespace App\Services;

use App\Models\KategoriSurat;
use App\Models\Pengaduan;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class PdfService
{
    /**
     * Generate consistent PDF content for pengaduan using the same approach as preview
     */
    public function generatePengaduanPdf(Pengaduan $pengaduan, bool $saveToFile = true): mixed
    {
        // Load relationships - check if using warga_id or user_id
        if (Schema::hasColumn('pengaduan', 'warga_id')) {
            $pengaduan->load(['kategoriSurat', 'warga.kartuKeluarga']);
        } else {
            $pengaduan->load(['kategoriSurat', 'user.warga.kartuKeluarga']);
        }

        $kategoriSurat = $pengaduan->kategoriSurat;
        if (!$kategoriSurat) {
            $kategoriSurat = $this->getDefaultPengaduanKategoriSurat();
        }

        $pdfData = $this->preparePdfData($pengaduan);

        // Generate PDF using the same method as preview for consistency
        $pdf = Pdf::loadView('pdf.official-letter', array_merge([
            'kategori' => $kategoriSurat,
            'tanggal_surat' => now()->format('d F Y'),
            'nomor_surat' => $pengaduan->kode_pengaduan,
        ], $pdfData));

        if ($saveToFile) {
            // Delete old PDF file if exists before generating new one
            if ($pengaduan->pdf_path && Storage::disk('public')->exists($pengaduan->pdf_path)) {
                Storage::disk('public')->delete($pengaduan->pdf_path);
                Log::info('Deleted old PDF file', ['old_path' => $pengaduan->pdf_path]);
            }

            // Generate new file path
            $fileName = 'pengaduan_' . $pengaduan->kode_pengaduan . '_' . time() . '.pdf';
            $pdfPath = 'documents/pengaduan/' . $fileName;

            // Save PDF to storage
            Storage::disk('public')->put($pdfPath, $pdf->output());

            // Update pengaduan with new PDF path
            $pengaduan->update([
                'pdf_path' => $pdfPath,
                'pdf_generated_at' => now()
            ]);

            Log::info('Generated consistent PDF', [
                'pengaduan_id' => $pengaduan->id,
                'pdf_path' => $pdfPath,
                'storage_path' => Storage::disk('public')->path($pdfPath)
            ]);

            return $pdfPath;
        }

        return $pdf;
    }

    /**
     * Generate pengaduan number
     */
    public function generatePengaduanNumber(Pengaduan $pengaduan): string
    {
        $month = Carbon::now()->format('m');
        $year = Carbon::now()->format('Y');
        $counter = str_pad($pengaduan->id, 3, '0', STR_PAD_LEFT);

        // Format: 001/RT03-RW01/PG/MM/YYYY
        return sprintf('%s/RT03-RW01/PG/%s/%s', $counter, $month, $year);
    }

    /**
     * Get pelapor data from pengaduan
     */
    public function getPelaporData(Pengaduan $pengaduan): array
    {
        $pelapor = [];

        // Try to get data from direct warga relationship first
        if ($pengaduan->warga) {
            $pelapor = [
                'nama' => $pengaduan->warga->nama_lengkap ?? 'Tidak tersedia',
                'nik' => $pengaduan->warga->nik ?? 'Tidak tersedia',
                'no_hp' => $pengaduan->warga->no_hp ?? 'Tidak tersedia',
                'email' => $pengaduan->warga->email ?? 'Tidak tersedia',
                'alamat' => $this->getAlamatFromWarga($pengaduan->warga),
                'rt_rw' => $this->getRtRwFromWarga($pengaduan->warga)
            ];
        }
        // Fallback to user->warga relationship
        elseif ($pengaduan->user?->warga) {
            $warga = $pengaduan->user->warga;
            $pelapor = [
                'nama' => $warga->nama_lengkap ?? $pengaduan->user->name ?? 'Tidak tersedia',
                'nik' => $warga->nik ?? 'Tidak tersedia',
                'no_hp' => $warga->no_hp ?? 'Tidak tersedia',
                'email' => $pengaduan->user->email ?? 'Tidak tersedia',
                'alamat' => $this->getAlamatFromWarga($warga),
                'rt_rw' => $this->getRtRwFromWarga($warga)
            ];
        }
        // Fallback to user only
        elseif ($pengaduan->user) {
            $pelapor = [
                'nama' => $pengaduan->user->name ?? 'Tidak tersedia',
                'nik' => 'Tidak tersedia',
                'no_hp' => 'Tidak tersedia',
                'email' => $pengaduan->user->email ?? 'Tidak tersedia',
                'alamat' => 'Tidak tersedia',
                'rt_rw' => 'Tidak tersedia'
            ];
        }
        // Default fallback
        else {
            $pelapor = [
                'nama' => 'Tidak tersedia',
                'nik' => 'Tidak tersedia',
                'no_hp' => 'Tidak tersedia',
                'email' => 'Tidak tersedia',
                'alamat' => 'Tidak tersedia',
                'rt_rw' => 'Tidak tersedia'
            ];
        }

        return $pelapor;
    }

    /**
     * Get alamat from warga with kartu keluarga
     */
    private function getAlamatFromWarga($warga): string
    {
        if (!$warga || !$warga->kartuKeluarga) {
            return 'Tidak tersedia';
        }

        $kk = $warga->kartuKeluarga;
        $alamat = '';

        if ($kk->alamat) {
            $alamat = $kk->alamat;
        } else {
            $parts = [];
            if ($kk->blok) $parts[] = "Blok {$kk->blok}";
            if ($kk->no_rumah) $parts[] = "No. {$kk->no_rumah}";
            $alamat = implode(' ', $parts);
        }

        return $alamat ?: 'Tidak tersedia';
    }

    /**
     * Get RT/RW from warga with kartu keluarga
     */
    private function getRtRwFromWarga($warga): string
    {
        if (!$warga || !$warga->kartuKeluarga) {
            return 'Tidak tersedia';
        }

        $kk = $warga->kartuKeluarga;
        $rt = $kk->rt ?? '03';
        $rw = $kk->rw ?? '01';

        return "RT {$rt}/RW {$rw}";
    }

    /**
     * Prepare comprehensive PDF data for pengaduan using template builder
     */
    public function preparePdfData(Pengaduan $pengaduan, ?array $signatureData = null): array
    {
        $pelaporData = $this->getPelaporData($pengaduan);

        // Check for existing signature in database if no new signature is provided
        if (!$signatureData && $pengaduan->digital_signature) {
            try {
                $existingSignature = is_string($pengaduan->digital_signature)
                    ? json_decode($pengaduan->digital_signature, true)
                    : $pengaduan->digital_signature;

                if (is_array($existingSignature)) {
                    $signatureData = $existingSignature;
                }
            } catch (\Exception $e) {
                Log::warning('Failed to parse existing signature data', [
                    'pengaduan_id' => $pengaduan->id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        // Also check signature_metadata field as alternative
        if (!$signatureData && $pengaduan->signature_metadata) {
            try {
                $signatureMetadata = is_string($pengaduan->signature_metadata)
                    ? json_decode($pengaduan->signature_metadata, true)
                    : $pengaduan->signature_metadata;

                if (is_array($signatureMetadata)) {
                    $signatureData = $signatureMetadata;
                }
            } catch (\Exception $e) {
                Log::warning('Failed to parse signature metadata', [
                    'pengaduan_id' => $pengaduan->id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        // Convert signature image to base64 for PDF compatibility
        if ($signatureData && isset($signatureData['signature_image'])) {
            $signaturePath = $signatureData['signature_image'];

            Log::info('Processing signature conversion', [
                'pengaduan_id' => $pengaduan->id,
                'signature_path' => $signaturePath,
                'storage_disk_path' => Storage::disk('public')->path($signaturePath),
                'file_exists_storage' => Storage::disk('public')->exists($signaturePath),
                'file_exists_direct' => file_exists(Storage::disk('public')->path($signaturePath))
            ]);

            // Check if file exists and convert to base64
            if (Storage::disk('public')->exists($signaturePath)) {
                try {
                    $imageContent = Storage::disk('public')->get($signaturePath);
                    $imageInfo = pathinfo($signaturePath);
                    $extension = strtolower($imageInfo['extension'] ?? 'png');

                    // Convert to base64 data URL for PDF
                    $mimeType = match ($extension) {
                        'jpg', 'jpeg' => 'image/jpeg',
                        'png' => 'image/png',
                        default => 'image/png'
                    };

                    $base64Image = 'data:' . $mimeType . ';base64,' . base64_encode($imageContent);
                    $signatureData['signature_data'] = $base64Image;

                    Log::info('Signature image converted to base64', [
                        'pengaduan_id' => $pengaduan->id,
                        'original_path' => $signaturePath,
                        'file_size' => strlen($imageContent),
                        'mime_type' => $mimeType,
                        'base64_length' => strlen($base64Image)
                    ]);
                } catch (\Exception $e) {
                    Log::error('Failed to convert signature image to base64', [
                        'pengaduan_id' => $pengaduan->id,
                        'signature_path' => $signaturePath,
                        'error' => $e->getMessage(),
                        'trace' => $e->getTraceAsString()
                    ]);
                }
            } else {
                // Try alternative methods to find the file
                $alternativePaths = [
                    $signaturePath,
                    'signatures/' . basename($signaturePath),
                    'storage/signatures/' . basename($signaturePath)
                ];

                $found = false;
                foreach ($alternativePaths as $altPath) {
                    if (Storage::disk('public')->exists($altPath)) {
                        Log::info('Found signature at alternative path', [
                            'pengaduan_id' => $pengaduan->id,
                            'original_path' => $signaturePath,
                            'found_path' => $altPath
                        ]);

                        try {
                            $imageContent = Storage::disk('public')->get($altPath);
                            $imageInfo = pathinfo($altPath);
                            $extension = strtolower($imageInfo['extension'] ?? 'png');

                            $mimeType = match ($extension) {
                                'jpg', 'jpeg' => 'image/jpeg',
                                'png' => 'image/png',
                                default => 'image/png'
                            };

                            $base64Image = 'data:' . $mimeType . ';base64,' . base64_encode($imageContent);
                            $signatureData['signature_data'] = $base64Image;
                            $found = true;
                            break;
                        } catch (\Exception $e) {
                            Log::error('Failed to process alternative path', [
                                'path' => $altPath,
                                'error' => $e->getMessage()
                            ]);
                        }
                    }
                }

                if (!$found) {
                    Log::warning('Signature image file not found in any location', [
                        'pengaduan_id' => $pengaduan->id,
                        'original_path' => $signaturePath,
                        'storage_path' => Storage::disk('public')->path($signaturePath),
                        'tried_paths' => $alternativePaths
                    ]);
                }
            }
        }

        // Prepare template variables for dynamic replacement in template builder
        $templateVariables = [
            '[KODE_PENGADUAN]' => $pengaduan->kode_pengaduan,
            '[JUDUL_PENGADUAN]' => $pengaduan->judul ?? 'Tidak tersedia',
            '[DESKRIPSI_PENGADUAN]' => $pengaduan->deskripsi ?? $pengaduan->deskripsi_pengaduan ?? 'Tidak tersedia',
            '[PRIORITAS]' => ucfirst($pengaduan->prioritas ?? 'normal'),
            '[STATUS]' => ucfirst($pengaduan->status_penyelesaian ?? 'diajukan'),
            '[TANGGAL_PENGADUAN]' => Carbon::parse($pengaduan->tgl_pengaduan ?? $pengaduan->created_at)->locale('id')->isoFormat('dddd, D MMMM Y'),
            '[TANGGAL_KEJADIAN]' => $pengaduan->tanggal_kejadian ? Carbon::parse($pengaduan->tanggal_kejadian)->locale('id')->isoFormat('dddd, D MMMM Y') : 'Tidak tersedia',
            '[LOKASI_PENGADUAN]' => $pengaduan->lokasi_pengaduan ?? 'Tidak tersedia',
            '[NAMA_FASILITAS]' => $pengaduan->nama_fasilitas ?? 'Tidak tersedia',
            '[KATEGORI]' => $pengaduan->kategoriSurat?->nama_kategori ?? 'Tidak tersedia',
            '[NAMA]' => $pelaporData['nama'],
            '[NIK]' => $pelaporData['nik'],
            '[ALAMAT]' => $pelaporData['alamat'],
            '[RT_RW]' => $pelaporData['rt_rw'],
            '[NO_HP]' => $pelaporData['no_hp'],
            '[EMAIL]' => $pelaporData['email'],
            '[NOMOR_SURAT]' => $this->generatePengaduanNumber($pengaduan),
            '[TANGGAL_SURAT]' => Carbon::now()->locale('id')->isoFormat('dddd, D MMMM Y'),
        ];

        // Data untuk template builder dengan format yang sesuai official-letter.blade.php
        $pdfData = [
            'type' => 'pengaduan',
            'title' => 'TANDA TERIMA PENGADUAN',
            'nomor_surat' => $this->generatePengaduanNumber($pengaduan),
            'tanggal_surat' => Carbon::now()->locale('id')->isoFormat('D MMMM Y'),
            'kepada' => $pelaporData['nama'],
            'alamat_tujuan' => $pelaporData['alamat'],

            // Data pengaduan khusus untuk conditional rendering di template
            'pengaduan' => $pengaduan,
            'pelapor' => $pelaporData,

            // Template variables untuk replacement di template builder
            'template_variables' => $templateVariables,

            // Standard template data
            'watermark_logo' => asset('assets/logo.png'),
            'penandatangan' => [
                'nama' => $signatureData['signer_name'] ?? 'Pengurus Perumahan Villa Wisdoro Permai',
                'jabatan' => $signatureData['signer_position'] ?? 'Pengurus'
            ]
        ];

        // Add signature data if exists (either new or existing from database)
        if ($signatureData) {
            $pdfData['signature'] = $signatureData;
            $pdfData['penandatangan'] = [
                'nama' => $signatureData['signer_name'],
                'jabatan' => $signatureData['signer_position']
            ];
        }

        return $pdfData;
    }

    /**
     * Get default pengaduan kategori surat from template builder
     */
    private function getDefaultPengaduanKategoriSurat(): \App\Models\KategoriSurat
    {
        $kategoriSurat = \App\Models\KategoriSurat::where('nama_kategori', 'like', 'Pengaduan Lingkungan%')
            ->where('is_active', true)
            ->first();

        if (!$kategoriSurat) {
            throw new \Exception('Kategori surat pengaduan tidak ditemukan. Pastikan kategori surat pengaduan sudah dibuat di template builder. Silakan buat kategori surat dengan nama yang dimulai "Pengaduan Lingkungan".');
        }

        return $kategoriSurat;
    }

    /**
     * Validate if kategori surat is valid for pengaduan
     */
    public function validatePengaduanKategoriSurat(\App\Models\KategoriSurat $kategoriSurat): bool
    {
        return str_contains(strtolower($kategoriSurat->nama_kategori), 'pengaduan');
    }
}
