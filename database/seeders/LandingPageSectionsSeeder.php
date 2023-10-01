<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PageSection;

class LandingPageSectionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear existing landing page sections
        PageSection::where('page_type', 'landing')->delete();

        $sections = [
            [
                'page_type' => 'landing',
                'section_id' => 'hero-main',
                'component_type' => 'hero',
                'content' => [
                    'title' => 'Perumahan Villa Windaro Permai',
                    'subtitle' => 'Sistem Manajemen Perumahan Modern',
                    'description' => 'Solusi terpadu untuk pengelolaan administrasi perumahan yang memudahkan warga dalam mengurus berbagai keperluan administrasi.',
                    'backgroundType' => 'gradient',
                    'alignment' => 'center',
                    'buttons' => [
                        [
                            'text' => 'Masuk Sistem',
                            'url' => '/login',
                            'style' => 'primary',
                            'target' => '_self'
                        ],
                        [
                            'text' => 'Daftar Sekarang',
                            'url' => '/register',
                            'style' => 'secondary',
                            'target' => '_self'
                        ]
                    ]
                ],
                'styles' => [
                    'backgroundColor' => 'rgba(59, 130, 246, 0.1)',
                    'textColor' => '#ffffff',
                    'padding' => '5rem 0'
                ],
                'sort_order' => 1,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'about-section',
                'component_type' => 'text',
                'content' => [
                    'content' => '<div class="text-center">
                        <h2 class="text-3xl font-bold mb-6">Tentang Perumahan Villa Windaro Permai</h2>
                        <p class="text-lg text-gray-600 mb-8">Perumahan Villa Windaro Permai adalah kompleks perumahan modern yang mengutamakan kenyamanan dan kemudahan bagi seluruh warga. Dengan sistem manajemen digital yang terintegrasi, kami memudahkan warga dalam mengurus berbagai keperluan administrasi.</p>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
                            <div class="text-center">
                                <div class="text-4xl font-bold text-blue-600 mb-2">500+</div>
                                <div class="text-gray-600">Unit Rumah</div>
                            </div>
                            <div class="text-center">
                                <div class="text-4xl font-bold text-green-600 mb-2">24/7</div>
                                <div class="text-gray-600">Layanan Online</div>
                            </div>
                            <div class="text-center">
                                <div class="text-4xl font-bold text-purple-600 mb-2">100%</div>
                                <div class="text-gray-600">Digital</div>
                            </div>
                        </div>
                    </div>',
                    'alignment' => 'center'
                ],
                'sort_order' => 2,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'services-cards',
                'component_type' => 'card_grid',
                'content' => [
                    'cards' => [
                        [
                            'title' => 'Administrasi Surat',
                            'description' => 'Ajukan berbagai jenis surat seperti surat pengantar, surat keterangan, dan lainnya secara online.',
                            'image' => '/assets/service-1.jpg',
                            'url' => '#layanan'
                        ],
                        [
                            'title' => 'Pembayaran Iuran',
                            'description' => 'Bayar iuran bulanan, keamanan, dan kebersihan dengan mudah melalui sistem online.',
                            'image' => '/assets/service-2.jpg',
                            'url' => '#layanan'
                        ],
                        [
                            'title' => 'Pengaduan Online',
                            'description' => 'Sampaikan keluhan dan saran Anda melalui sistem pengaduan online yang responsif.',
                            'image' => '/assets/service-3.jpg',
                            'url' => '#layanan'
                        ],
                        [
                            'title' => 'Pengumuman Terkini',
                            'description' => 'Dapatkan informasi terbaru seputar kegiatan dan pengumuman perumahan.',
                            'image' => '/assets/service-4.jpg',
                            'url' => '#layanan'
                        ]
                    ]
                ],
                'sort_order' => 3,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'testimonials-section',
                'component_type' => 'testimonials',
                'content' => [
                    'testimonials' => [
                        [
                            'content' => 'Sistem administrasi online sangat memudahkan saya dalam mengurus surat-surat. Tidak perlu antri lagi!',
                            'author' => 'Budi Santoso',
                            'position' => 'Warga Blok A',
                            'image' => '/assets/testimonial-1.jpg'
                        ],
                        [
                            'content' => 'Pembayaran iuran jadi lebih praktis dan transparan. Terima kasih untuk inovasi ini.',
                            'author' => 'Siti Nurhaliza',
                            'position' => 'Warga Blok B',
                            'image' => '/assets/testimonial-2.jpg'
                        ],
                        [
                            'content' => 'Pengaduan saya ditanggapi dengan cepat. Pelayanan yang sangat memuaskan.',
                            'author' => 'Ahmad Rahman',
                            'position' => 'Warga Blok C',
                            'image' => '/assets/testimonial-3.jpg'
                        ]
                    ]
                ],
                'sort_order' => 4,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'kegiatan-terbaru',
                'component_type' => 'kegiatan',
                'content' => [
                    'title' => 'Kegiatan Terbaru',
                    'subtitle' => 'Berbagai kegiatan dan acara yang dilakukan di perumahan kami',
                    'limit' => 6,
                    'layout' => 'grid',
                    'columns' => '3',
                    'showDate' => true,
                    'showDescription' => true,
                    'showButton' => true,
                    'buttonText' => 'Lihat Detail'
                ],
                'styles' => [
                    'backgroundColor' => '#f8fafc',
                    'padding' => '4rem 0'
                ],
                'sort_order' => 5,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'contact-form',
                'component_type' => 'contact_form',
                'content' => [
                    'title' => 'Hubungi Kami',
                    'description' => 'Ada pertanyaan atau butuh bantuan? Jangan ragu untuk menghubungi kami.',
                    'submitText' => 'Kirim Pesan'
                ],
                'sort_order' => 6,
                'is_active' => true,
                'is_visible' => true,
            ],
            [
                'page_type' => 'landing',
                'section_id' => 'location-map',
                'component_type' => 'map',
                'content' => [
                    'title' => 'Lokasi Kami',
                    'address' => 'Jl. Villa Windaro Permai, Kecamatan Windaro, Kota Permai',
                    'type' => 'address',
                    'width' => '100%',
                    'height' => '400px',
                    'embedCode' => '',
                    'embedUrl' => ''
                ],
                'sort_order' => 7,
                'is_active' => true,
                'is_visible' => true,
            ]
        ];

        foreach ($sections as $sectionData) {
            PageSection::create($sectionData);
        }
    }
}
