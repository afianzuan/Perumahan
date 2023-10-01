<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class PageSection extends Model
{
    protected $fillable = [
        'page_type',
        'section_id',
        'component_type',
        'content',
        'styles',
        'sort_order',
        'is_active',
        'is_visible',
        'responsive_settings',
        'animation_settings',
    ];

    protected $casts = [
        'content' => 'array',
        'styles' => 'array',
        'responsive_settings' => 'array',
        'animation_settings' => 'array',
        'is_active' => 'boolean',
        'is_visible' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Scope untuk mendapatkan section yang aktif
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope untuk mendapatkan section yang visible
     */
    public function scopeVisible($query)
    {
        return $query->where('is_visible', true);
    }

    /**
     * Scope untuk halaman tertentu
     */
    public function scopeForPage($query, string $pageType)
    {
        return $query->where('page_type', $pageType);
    }

    /**
     * Scope untuk urutkan berdasarkan sort_order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order');
    }

    /**
     * Get sections for a specific page type with active and visible filters
     */
    public static function getPageSections(string $pageType): \Illuminate\Database\Eloquent\Collection
    {
        return static::forPage($pageType)
            ->active()
            ->visible()
            ->ordered()
            ->get();
    }

    /**
     * Generate unique section ID
     */
    public static function generateSectionId(): string
    {
        do {
            $sectionId = 'section_' . uniqid();
        } while (static::where('section_id', $sectionId)->exists());

        return $sectionId;
    }

    /**
     * Get available component types
     */
    public static function getAvailableComponentTypes(): array
    {
        return [
            'hero' => [
                'name' => 'Hero Section',
                'description' => 'Large banner with title, subtitle, and call-to-action',
                'icon' => 'layout-template',
                'category' => 'Header',
                'fields' => [
                    'title' => [
                        'label' => 'Judul',
                        'type' => 'text',
                        'placeholder' => 'Masukkan judul hero...',
                        'default' => 'Welcome to Our Website',
                        'required' => true
                    ],
                    'subtitle' => [
                        'label' => 'Subjudul',
                        'type' => 'text',
                        'placeholder' => 'Masukkan subjudul...',
                        'default' => ''
                    ],
                    'description' => [
                        'label' => 'Deskripsi',
                        'type' => 'textarea',
                        'placeholder' => 'Masukkan deskripsi...',
                        'default' => ''
                    ],
                    'backgroundType' => [
                        'label' => 'Tipe Background',
                        'type' => 'select',
                        'options' => ['image', 'video', 'gradient', 'color'],
                        'default' => 'gradient'
                    ],
                    'backgroundImage' => [
                        'label' => 'Background Image',
                        'type' => 'image',
                        'placeholder' => 'URL gambar background...',
                        'default' => ''
                    ],
                    'backgroundVideo' => [
                        'label' => 'Background Video',
                        'type' => 'video',
                        'placeholder' => 'URL video background...',
                        'default' => ''
                    ],
                    'backgroundColor' => [
                        'label' => 'Background Color',
                        'type' => 'color',
                        'default' => '#1e40af'
                    ],
                    'alignment' => [
                        'label' => 'Alignment',
                        'type' => 'select',
                        'options' => ['left', 'center', 'right'],
                        'default' => 'center'
                    ],
                    'buttons' => [
                        'label' => 'Tombol',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'text' => [
                                'label' => 'Teks Tombol',
                                'type' => 'text',
                                'placeholder' => 'Teks tombol...',
                                'required' => true
                            ],
                            'url' => [
                                'label' => 'URL',
                                'type' => 'url',
                                'placeholder' => 'https://...',
                                'required' => true
                            ],
                            'style' => [
                                'label' => 'Style',
                                'type' => 'select',
                                'options' => ['primary', 'secondary', 'outline'],
                                'default' => 'primary'
                            ],
                            'target' => [
                                'label' => 'Target',
                                'type' => 'select',
                                'options' => ['_self', '_blank'],
                                'default' => '_self'
                            ]
                        ]
                    ]
                ]
            ],
            'text' => [
                'name' => 'Text Content',
                'description' => 'Rich text editor with formatting options',
                'icon' => 'type',
                'category' => 'Content',
                'fields' => [
                    'content' => [
                        'label' => 'Konten',
                        'type' => 'rich_text',
                        'placeholder' => 'Masukkan konten teks...',
                        'default' => '<p>Masukkan konten teks Anda di sini...</p>',
                        'required' => true
                    ],
                    'alignment' => [
                        'label' => 'Alignment',
                        'type' => 'select',
                        'options' => ['left', 'center', 'right', 'justify'],
                        'default' => 'left'
                    ]
                ]
            ],
            'image' => [
                'name' => 'Image',
                'description' => 'Single image with caption and link options',
                'icon' => 'image',
                'category' => 'Media',
                'fields' => [
                    'src' => [
                        'label' => 'URL Gambar',
                        'type' => 'image',
                        'placeholder' => 'https://example.com/image.jpg',
                        'default' => ''
                    ],
                    'alt' => [
                        'label' => 'Alt Text',
                        'type' => 'text',
                        'placeholder' => 'Deskripsi gambar...',
                        'default' => ''
                    ],
                    'caption' => [
                        'label' => 'Caption',
                        'type' => 'text',
                        'placeholder' => 'Caption gambar...',
                        'default' => ''
                    ]
                ]
            ],
            'gallery' => [
                'name' => 'Image Gallery',
                'description' => 'Collection of images in grid or carousel',
                'icon' => 'images',
                'category' => 'Media',
                'fields' => [
                    'images' => [
                        'label' => 'Gambar',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'src' => [
                                'label' => 'URL Gambar',
                                'type' => 'text',
                                'placeholder' => 'https://example.com/image.jpg'
                            ],
                            'alt' => [
                                'label' => 'Alt Text',
                                'type' => 'text',
                                'placeholder' => 'Deskripsi gambar'
                            ]
                        ]
                    ]
                ]
            ],
            'video' => [
                'name' => 'Video',
                'description' => 'Embedded video from YouTube, Vimeo, or upload',
                'icon' => 'video',
                'category' => 'Media',
                'fields' => [
                    'url' => [
                        'label' => 'URL Video',
                        'type' => 'video',
                        'placeholder' => 'https://youtube.com/watch?v=...',
                        'default' => ''
                    ],
                    'title' => [
                        'label' => 'Judul Video',
                        'type' => 'text',
                        'placeholder' => 'Judul video...',
                        'default' => ''
                    ]
                ]
            ],
            'slider' => [
                'name' => 'Slider/Carousel',
                'description' => 'Image or content slider with navigation',
                'icon' => 'chevrons-right',
                'category' => 'Interactive',
                'fields' => [
                    'slides' => [
                        'label' => 'Slides',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'title' => [
                                'label' => 'Judul',
                                'type' => 'text',
                                'placeholder' => 'Judul slide...'
                            ],
                            'image' => [
                                'label' => 'Gambar',
                                'type' => 'text',
                                'placeholder' => 'https://example.com/image.jpg'
                            ]
                        ]
                    ]
                ]
            ],
            'accordion' => [
                'name' => 'Accordion/Collapse',
                'description' => 'Expandable content sections',
                'icon' => 'chevron-down',
                'category' => 'Interactive',
                'fields' => [
                    'items' => [
                        'label' => 'Items',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'title' => [
                                'label' => 'Judul',
                                'type' => 'text',
                                'placeholder' => 'Judul accordion...'
                            ],
                            'content' => [
                                'label' => 'Konten',
                                'type' => 'textarea',
                                'placeholder' => 'Konten accordion...'
                            ]
                        ]
                    ]
                ]
            ],
            'tabs' => [
                'name' => 'Tabs',
                'description' => 'Tabbed content sections',
                'icon' => 'folder-open',
                'category' => 'Interactive',
                'fields' => [
                    'tabs' => [
                        'label' => 'Tabs',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'title' => [
                                'label' => 'Judul Tab',
                                'type' => 'text',
                                'placeholder' => 'Tab 1'
                            ],
                            'content' => [
                                'label' => 'Konten Tab',
                                'type' => 'textarea',
                                'placeholder' => 'Konten tab...'
                            ]
                        ]
                    ]
                ]
            ],
            'card_grid' => [
                'name' => 'Card Grid',
                'description' => 'Grid of cards with title, image, and description',
                'icon' => 'grid-3x3',
                'category' => 'Layout',
                'fields' => [
                    'cards' => [
                        'label' => 'Cards',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'title' => [
                                'label' => 'Judul Card',
                                'type' => 'text',
                                'placeholder' => 'Judul card...',
                                'required' => true
                            ],
                            'description' => [
                                'label' => 'Deskripsi',
                                'type' => 'textarea',
                                'placeholder' => 'Deskripsi card...',
                                'required' => true
                            ],
                            'image' => [
                                'label' => 'Gambar',
                                'type' => 'image',
                                'placeholder' => 'URL gambar...',
                                'default' => ''
                            ],
                            'url' => [
                                'label' => 'URL Link',
                                'type' => 'url',
                                'placeholder' => 'https://...',
                                'default' => ''
                            ]
                        ]
                    ]
                ]
            ],
            'testimonials' => [
                'name' => 'Testimonials',
                'description' => 'Customer testimonials and reviews',
                'icon' => 'quote',
                'category' => 'Social',
                'fields' => [
                    'testimonials' => [
                        'label' => 'Testimonials',
                        'type' => 'repeater',
                        'default' => [],
                        'fields' => [
                            'content' => [
                                'label' => 'Testimonial',
                                'type' => 'textarea',
                                'placeholder' => 'Testimonial content...',
                                'required' => true
                            ],
                            'author' => [
                                'label' => 'Author',
                                'type' => 'text',
                                'placeholder' => 'Nama author...',
                                'required' => true
                            ],
                            'position' => [
                                'label' => 'Posisi/Jabatan',
                                'type' => 'text',
                                'placeholder' => 'Posisi atau jabatan...',
                                'default' => ''
                            ],
                            'image' => [
                                'label' => 'Foto',
                                'type' => 'image',
                                'placeholder' => 'URL foto...',
                                'default' => ''
                            ]
                        ]
                    ]
                ]
            ],
            'contact_form' => [
                'name' => 'Contact Form',
                'description' => 'Contact form with customizable fields',
                'icon' => 'mail',
                'category' => 'Forms',
                'fields' => [
                    'title' => [
                        'label' => 'Judul Form',
                        'type' => 'text',
                        'placeholder' => 'Contact Us',
                        'default' => 'Contact Us',
                        'required' => true
                    ],
                    'description' => [
                        'label' => 'Deskripsi',
                        'type' => 'textarea',
                        'placeholder' => 'Deskripsi form...',
                        'default' => ''
                    ],
                    'submitText' => [
                        'label' => 'Teks Tombol Submit',
                        'type' => 'text',
                        'placeholder' => 'Kirim Pesan',
                        'default' => 'Send Message'
                    ]
                ]
            ],
            'map' => [
                'name' => 'Map',
                'description' => 'Google Maps embed or custom map',
                'icon' => 'map-pin',
                'category' => 'Location',
                'fields' => [
                    'title' => [
                        'label' => 'Judul Peta',
                        'type' => 'text',
                        'placeholder' => 'Lokasi Kami',
                        'default' => 'Lokasi Kami'
                    ],
                    'type' => [
                        'label' => 'Jenis Peta',
                        'type' => 'select',
                        'options' => ['embed', 'address'],
                        'default' => 'embed',
                        'description' => 'Pilih cara menampilkan peta'
                    ],
                    'embedCode' => [
                        'label' => 'Embed Code (iframe)',
                        'type' => 'textarea',
                        'placeholder' => '<iframe src="https://www.google.com/maps/embed?pb=..." width="600" height="450"...',
                        'default' => '',
                        'description' => 'Copy iframe code dari Google Maps → Share → Embed a map'
                    ],
                    'embedUrl' => [
                        'label' => 'Direct Embed URL',
                        'type' => 'url',
                        'placeholder' => 'https://www.google.com/maps/embed?pb=...',
                        'default' => '',
                        'description' => 'Paste direct embed URL dari penyedia map manapun'
                    ],
                    'address' => [
                        'label' => 'Alamat Lengkap',
                        'type' => 'textarea',
                        'placeholder' => 'Jl. Amarta, Delima, Kec. Tampan, Kota Pekanbaru, Riau 28292',
                        'default' => '',
                        'description' => 'Semakin detail alamat, semakin akurat lokasi di peta'
                    ],
                    'width' => [
                        'label' => 'Lebar Peta',
                        'type' => 'text',
                        'placeholder' => '100%',
                        'default' => '100%',
                        'description' => 'Lebar peta (px, %, dll)'
                    ],
                    'height' => [
                        'label' => 'Tinggi Peta',
                        'type' => 'text',
                        'placeholder' => '400px',
                        'default' => '400px',
                        'description' => 'Tinggi peta (px, vh, dll)'
                    ]
                ]
            ],
            'kegiatan' => [
                'name' => 'Kegiatan',
                'description' => 'Display community activities and events',
                'icon' => 'calendar',
                'category' => 'Content',
                'fields' => [
                    'title' => [
                        'label' => 'Judul Section',
                        'type' => 'text',
                        'placeholder' => 'Kegiatan Terbaru',
                        'default' => 'Kegiatan Perumahan',
                        'required' => true
                    ],
                    'subtitle' => [
                        'label' => 'Subjudul',
                        'type' => 'text',
                        'placeholder' => 'Berbagai kegiatan yang dilakukan di perumahan',
                        'default' => ''
                    ],
                    'limit' => [
                        'label' => 'Jumlah Kegiatan',
                        'type' => 'number',
                        'placeholder' => '6',
                        'default' => 6,
                        'min' => 1,
                        'max' => 20
                    ],
                    'layout' => [
                        'label' => 'Layout',
                        'type' => 'select',
                        'options' => ['grid', 'list', 'slider'],
                        'default' => 'grid'
                    ],
                    'columns' => [
                        'label' => 'Kolom (Grid)',
                        'type' => 'select',
                        'options' => ['2', '3', '4'],
                        'default' => '3'
                    ],
                    'showDate' => [
                        'label' => 'Tampilkan Tanggal',
                        'type' => 'checkbox',
                        'default' => true
                    ],
                    'showDescription' => [
                        'label' => 'Tampilkan Deskripsi',
                        'type' => 'checkbox',
                        'default' => true
                    ],
                    'showButton' => [
                        'label' => 'Tampilkan Tombol Detail',
                        'type' => 'checkbox',
                        'default' => true
                    ],
                    'buttonText' => [
                        'label' => 'Text Tombol',
                        'type' => 'text',
                        'placeholder' => 'Lihat Detail',
                        'default' => 'Lihat Selengkapnya'
                    ]
                ]
            ],
            'stats' => [
                'name' => 'Statistics',
                'description' => 'Number counters and statistics display',
                'icon' => 'bar-chart',
                'category' => 'Data'
            ],
            'cta' => [
                'name' => 'Call to Action',
                'description' => 'Call-to-action section with button',
                'icon' => 'mouse-pointer',
                'category' => 'Marketing'
            ],
            'spacer' => [
                'name' => 'Spacer',
                'description' => 'Add vertical spacing between sections',
                'icon' => 'move-vertical',
                'category' => 'Layout'
            ],
            'divider' => [
                'name' => 'Divider',
                'description' => 'Visual separator line',
                'icon' => 'minus',
                'category' => 'Layout'
            ]
        ];
    }
}
