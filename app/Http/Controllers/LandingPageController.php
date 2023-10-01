<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\LandingPageContent;
use App\Models\PageSection;
use App\Models\KartuKeluarga;
use App\Models\Warga;
use App\Models\KategoriSurat;
use App\Models\Pengumuman;
use App\Models\Kegiatan;

class LandingPageController extends Controller
{
    /**
     * Display landing page
     */
    public function index()
    {
        // Get page sections for dynamic landing page
        $sections = PageSection::getPageSections('landing');

        // Get real-time statistics
        $stats = [
            'kartu_keluarga' => KartuKeluarga::count(),
            'warga' => Warga::count(),
            'surat' => KategoriSurat::count(),
            'pengumuman' => Pengumuman::count(),
        ];

        // Get recent activities/kegiatan for landing page
        $kegiatan = Kegiatan::published()
            ->orderBy('tanggal_kegiatan', 'desc')
            ->take(6)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'judul' => $item->judul,
                    'deskripsi' => $item->deskripsi,
                    'kategori' => $item->kategori,
                    'tanggal_kegiatan' => $item->tanggal_kegiatan,
                    'waktu_mulai' => $item->waktu_mulai ? $item->waktu_mulai->format('H:i') : null,
                    'waktu_selesai' => $item->waktu_selesai ? $item->waktu_selesai->format('H:i') : null,
                    'lokasi' => $item->lokasi,
                    'foto_kegiatan' => $item->foto_kegiatan,
                    'status' => $item->status,
                    'max_peserta' => $item->max_peserta,
                    'formatted_date' => $item->tanggal_kegiatan->format('d M Y'),
                    'is_upcoming' => $item->tanggal_kegiatan->isFuture(),
                    'is_today' => $item->tanggal_kegiatan->isToday(),
                ];
            });

        // If we have page sections, use the new page builder
        if ($sections->isNotEmpty()) {
            return Inertia::render('landing-page', [
                'sections' => $sections,
                'stats' => $stats,
            ]);
        }

        // Fallback to legacy landing page
        $contents = LandingPageContent::active()
            ->orderBy('sort_order')
            ->get()
            ->keyBy('key');

        $landingData = [
            // Hero section
            'hero' => [
                'title' => $contents->get('hero_title')?->value ?? 'Manajemen Perumahan Terpadu & Efisien',
                'subtitle' => $contents->get('hero_subtitle')?->value ?? 'Sistem manajemen modern untuk perumahan',
                'cta_text' => $contents->get('hero_cta_text')?->value ?? 'Mulai Sekarang',
            ],

            // Statistics with real data
            'statistics' => [
                [
                    'label' => 'Kartu Keluarga',
                    'value' => $stats['kartu_keluarga'],
                ],
                [
                    'label' => 'Warga',
                    'value' => $stats['warga'],
                ],
                [
                    'label' => 'Jenis Surat',
                    'value' => $stats['surat'],
                ],
                [
                    'label' => 'Pengumuman',
                    'value' => $stats['pengumuman'],
                ],
            ],

            // About section
            'about' => [
                'title' => $contents->get('about_title')?->value ?? 'Tentang Perumahan Villa Windaro Permai',
                'description' => $contents->get('about_description')?->value ?? '',
            ],

            // Vision & Mission
            'vision_mission' => [
                'visi' => $contents->get('visi')?->value ?? '',
                'misi' => $contents->get('misi')?->value ?? '',
            ],

            // Features
            'features' => $contents->get('features')?->value ?? [],

            // Services
            'services' => [
                'admin' => $contents->get('services_admin')?->value ?? [],
                'warga' => $contents->get('services_warga')?->value ?? [],
            ],

            // Contact
            'contact' => [
                'title' => $contents->get('contact_title')?->value ?? 'Hubungi Kami',
                'description' => $contents->get('contact_description')?->value ?? '',
                'info' => $contents->get('contact_info')?->value ?? [],
            ],
        ];

        return Inertia::render('landing-page', [
            'landingData' => $landingData,
            'kegiatan' => $kegiatan,
        ]);
    }
}
