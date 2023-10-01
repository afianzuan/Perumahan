import React from 'react';
import { PageSection } from '@/types/page-builder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { MapPin, Image, Grid, Video, FileText, Users, Calendar } from 'lucide-react';
import { SimpleMap } from '@/components/simple-map';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import KegiatanDetailModal from '@/components/kegiatan-detail-modal';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '../../css/swiper-custom.css';

interface SectionRendererProps {
    section: PageSection;
    className?: string;
}

// Type guard helpers
const isString = (value: unknown): value is string => typeof value === 'string';
const isArray = (value: unknown): value is unknown[] => Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === 'number';

// Interface sesuai dengan migration dan model Kegiatan
interface KegiatanItem {
    id: number;
    judul: string;
    deskripsi: string;
    kategori: 'sosial' | 'kerja_bakti' | 'rapat' | 'keamanan' | 'olahraga' | 'keagamaan' | 'lainnya';
    tanggal_kegiatan: string; // date
    waktu_mulai?: string; // time H:i
    waktu_selesai?: string; // time H:i
    lokasi?: string;
    foto_kegiatan?: string;
    foto_galeri?: string[]; // JSON array
    status: 'terjadwal' | 'berlangsung' | 'selesai' | 'dibatalkan';
    is_published: boolean;
    max_peserta?: number;
    catatan?: string;
    created_by: number;
    // Computed attributes from model
    kategori_label?: string;
    status_label?: string;
    status_color?: string;
    is_upcoming?: boolean;
    // For frontend display
    formatted_date?: string;
    formatted_time?: string;
    is_today?: boolean;
}

export default function SectionRenderer({ section, className = '' }: SectionRendererProps) {
    const { component_type, content, styles } = section;

    // Apply custom styles if available
    const customStyles = styles ? {
        backgroundColor: isString(styles.backgroundColor) ? styles.backgroundColor : undefined,
        color: isString(styles.textColor) ? styles.textColor : undefined,
        padding: isString(styles.padding) ? styles.padding : undefined,
        margin: isString(styles.margin) ? styles.margin : undefined,
    } : {};

    // Don't render if section is not visible
    if (!section.is_visible) {
        return null;
    }

    const renderContent = () => {
        switch (component_type) {
            case 'hero': {
                // Get background style based on backgroundType
                const getHeroBackgroundStyle = () => {
                    const backgroundType = content.backgroundType;
                    const baseStyle = { ...customStyles };

                    switch (backgroundType) {
                        case 'image':
                            if (isString(content.backgroundImage)) {
                                return {
                                    ...baseStyle,
                                    backgroundImage: `url(${content.backgroundImage})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat'
                                };
                            }
                            break;
                        case 'video':
                            return baseStyle;
                        case 'color':
                            return {
                                ...baseStyle,
                                backgroundColor: isString(content.backgroundColor) ? content.backgroundColor : '#1e40af'
                            };
                        case 'gradient':
                        default:
                            return {
                                ...baseStyle,
                                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
                            };
                    }
                    return baseStyle;
                };

                const heroBackgroundStyle = getHeroBackgroundStyle();
                const backgroundType = content.backgroundType;

                return (
                    <section
                        className={`relative text-white py-20 ${className}`}
                        style={heroBackgroundStyle}
                    >
                        {/* Video background if backgroundType is video */}
                        {backgroundType === 'video' && isString(content.backgroundVideo) && (
                            <div className="absolute inset-0 overflow-hidden">
                                <video
                                    autoPlay
                                    muted
                                    loop
                                    className="w-full h-full object-cover"
                                >
                                    <source src={content.backgroundVideo} type="video/mp4" />
                                </video>
                                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                            </div>
                        )}

                        {/* Content overlay */}
                        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                            <h1 className="text-4xl md:text-6xl font-bold mb-6">
                                {isString(content.title) ? content.title : 'Hero Title'}
                            </h1>
                            {isString(content.subtitle) && (
                                <p className="text-xl md:text-2xl opacity-90 mb-8">
                                    {content.subtitle}
                                </p>
                            )}
                            {isString(content.description) && (
                                <p className="text-lg opacity-80 mb-8 max-w-3xl mx-auto">
                                    {content.description}
                                </p>
                            )}
                            {isArray(content.buttons) && content.buttons.length > 0 && (
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    {(content.buttons as Array<{ text: string; url: string; style: string; target: string }>).map((button, index) => (
                                        <Button
                                            key={index}
                                            variant={button.style === 'primary' ? 'default' : button.style === 'secondary' ? 'secondary' : 'outline'}
                                            size="lg"
                                            asChild
                                        >
                                            <Link href={button.url} className="px-8 py-3">
                                                {button.text}
                                            </Link>
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            case 'text':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="prose prose-lg max-w-none">
                                {isString(content.content) ? (
                                    <div dangerouslySetInnerHTML={{ __html: content.content }} />
                                ) : (
                                    <p>Konten teks akan ditampilkan di sini.</p>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'image':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="text-center">
                                {isString(content.src) ? (
                                    <img
                                        src={content.src}
                                        alt={isString(content.alt) ? content.alt : 'Image'}
                                        className="max-w-full h-auto rounded-lg shadow-lg mx-auto"
                                    />
                                ) : (
                                    <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                                        <Image className="w-16 h-16 text-gray-400" />
                                    </div>
                                )}
                                {isString(content.caption) && (
                                    <p className="text-sm text-muted-foreground mt-4">{content.caption}</p>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'video':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="text-center">
                                {isString(content.title) && (
                                    <h2 className="text-3xl font-bold mb-4">{content.title}</h2>
                                )}
                                {isString(content.description) && (
                                    <p className="text-lg text-muted-foreground mb-8">{content.description}</p>
                                )}
                                {isString(content.url) ? (
                                    <div className="aspect-video bg-black rounded-lg overflow-hidden">
                                        <iframe
                                            src={content.url}
                                            className="w-full h-full"
                                            frameBorder="0"
                                            allowFullScreen
                                        />
                                    </div>
                                ) : (
                                    <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                                        <Video className="w-16 h-16 text-gray-400" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'gallery':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {isArray(content.images) && content.images.length > 0 ? (
                                    (content.images as Array<{ src: string; alt: string; caption?: string }>).map((image, index) => (
                                        <div key={index} className="group">
                                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                                {image.src ? (
                                                    <img
                                                        src={image.src}
                                                        alt={image.alt || ''}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Image className="w-12 h-12 text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                            {image.caption && (
                                                <p className="text-sm text-muted-foreground mt-2 text-center">{image.caption}</p>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-12">
                                        <Grid className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <p className="text-muted-foreground">Galeri akan ditampilkan di sini</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'card_grid':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {isArray(content.cards) && content.cards.length > 0 ? (
                                    (content.cards as Array<{ title: string; description: string; image?: string; url?: string }>).map((card, index) => (
                                        <Card key={index} className="group hover:shadow-lg transition-shadow duration-300">
                                            {card.image && (
                                                <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                                                    <img
                                                        src={card.image}
                                                        alt={card.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                            )}
                                            <CardHeader>
                                                <CardTitle className="text-lg">{card.title}</CardTitle>
                                                <CardDescription>{card.description}</CardDescription>
                                            </CardHeader>
                                            {card.url && (
                                                <CardContent className="pt-0">
                                                    <Button variant="outline" size="sm" asChild>
                                                        <a href={card.url}>Selengkapnya</a>
                                                    </Button>
                                                </CardContent>
                                            )}
                                        </Card>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-12">
                                        <Grid className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <p className="text-muted-foreground">Kartu akan ditampilkan di sini</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'testimonials':
                return (
                    <section className={`py-12 bg-gray-50 ${className}`} style={customStyles}>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="text-center mb-12">
                                <h2 className="text-3xl font-bold mb-4">Testimoni Warga</h2>
                                <p className="text-lg text-muted-foreground">Apa kata warga tentang layanan kami</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {isArray(content.testimonials) && content.testimonials.length > 0 ? (
                                    (content.testimonials as Array<{ content: string; author: string; position?: string; image?: string }>).map((testimonial, index) => (
                                        <Card key={index} className="p-6">
                                            <blockquote className="text-lg italic mb-4">
                                                "{testimonial.content}"
                                            </blockquote>
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                                                    {testimonial.image ? (
                                                        <img src={testimonial.image} alt={testimonial.author} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Users className="w-6 h-6 text-gray-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-semibold">{testimonial.author}</div>
                                                    {testimonial.position && (
                                                        <div className="text-sm text-muted-foreground">{testimonial.position}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-12">
                                        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <p className="text-muted-foreground">Testimoni akan ditampilkan di sini</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                );

            case 'contact_form':
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl text-center">
                                        {isString(content.title) ? content.title : 'Hubungi Kami'}
                                    </CardTitle>
                                    {isString(content.description) && (
                                        <CardDescription className="text-center">
                                            {content.description}
                                        </CardDescription>
                                    )}
                                </CardHeader>
                                <CardContent>
                                    <form className="space-y-6">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium mb-2">
                                                Nama Lengkap
                                            </label>
                                            <input
                                                type="text"
                                                id="name"
                                                name="name"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium mb-2">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="message" className="block text-sm font-medium mb-2">
                                                Pesan
                                            </label>
                                            <textarea
                                                id="message"
                                                name="message"
                                                rows={5}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <Button type="submit" className="w-full">
                                            {isString(content.submitText) ? content.submitText : 'Kirim Pesan'}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </div>
                    </section>
                );

            case 'map': {
                const mapType = isString(content.type) ? content.type : 'address';
                const mapWidth = isString(content.width) ? content.width : '100%';
                const mapHeight = isString(content.height) ? content.height : '400px';

                const renderMapContent = () => {
                    if (mapType === 'embed') {
                        // Check for both embedUrl and embedCode
                        const embedUrl = isString(content.embedUrl) ? content.embedUrl : '';
                        const embedCode = isString(content.embedCode) ? content.embedCode : '';

                        if (embedUrl) {
                            return (
                                <iframe
                                    src={embedUrl}
                                    width={mapWidth}
                                    height={mapHeight}
                                    style={{ border: 0, borderRadius: '0.5rem' }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Interactive Map"
                                    className="w-full shadow-lg"
                                />
                            );
                        } else if (embedCode) {
                            // Extract iframe from embed code and modify it
                            const modifiedEmbedCode = embedCode
                                .replace(/width="[^"]*"/g, `width="${mapWidth}"`)
                                .replace(/height="[^"]*"/g, `height="${mapHeight}"`)
                                .replace(/style="[^"]*"/g, 'style="border:0;border-radius:0.5rem;"')
                                .replace(/<iframe/g, '<iframe class="w-full shadow-lg"');

                            return (
                                <div
                                    dangerouslySetInnerHTML={{ __html: modifiedEmbedCode }}
                                    className="w-full"
                                />
                            );
                        }
                    } else if (mapType === 'address' && isString(content.address)) {
                        // Show address with interactive map
                        return (
                            <div className="space-y-6">
                                <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
                                    <div className="flex items-center gap-3 mb-3">
                                        <MapPin className="h-6 w-6 text-blue-600" />
                                        <div>
                                            <h3 className="font-semibold text-blue-900">Alamat Lengkap</h3>
                                            <p className="text-blue-700">{content.address}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 mt-4">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <a
                                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.address)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <MapPin className="h-4 w-4 mr-2" />
                                                Google Maps
                                            </a>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <a
                                                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(content.address)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <MapPin className="h-4 w-4 mr-2" />
                                                OpenStreetMap
                                            </a>
                                        </Button>
                                    </div>
                                </div>

                                {/* Interactive Map */}
                                <SimpleMap location={content.address} height="h-96" />
                            </div>
                        );
                    }

                    // Fallback placeholder
                    return (
                        <div
                            className="bg-gray-100 rounded-lg flex items-center justify-center shadow-lg"
                            style={{ height: mapHeight }}
                        >
                            <div className="text-center">
                                <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <p className="text-muted-foreground">
                                    {isString(content.address) ? content.address : 'Peta akan ditampilkan di sini'}
                                </p>
                                <p className="text-sm text-gray-500 mt-2">
                                    Konfigurasi peta di admin panel
                                </p>
                            </div>
                        </div>
                    );
                };

                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                            {(isString(content.title) || isString(content.address)) && (
                                <div className="text-center mb-8">
                                    {isString(content.title) && (
                                        <h2 className="text-3xl font-bold mb-4">{content.title}</h2>
                                    )}
                                    {isString(content.address) && (
                                        <div className="flex items-center justify-center gap-2 text-lg text-muted-foreground">
                                            <MapPin className="w-5 h-5" />
                                            <span>{content.address}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="w-full">
                                {renderMapContent()}
                            </div>

                            {/* Additional map info */}
                            {mapType === 'embed' && (isString(content.embedUrl) || isString(content.embedCode)) && (
                                <div className="mt-4 text-center">
                                    <p className="text-sm text-muted-foreground">
                                        📍 Peta interaktif - Klik dan drag untuk menjelajahi area
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            case 'kegiatan': {
                const limit = isNumber(content.limit) ? content.limit : 6;
                const [kegiatanData, setKegiatanData] = React.useState<KegiatanItem[]>([]);

                React.useEffect(() => {
                    const fetchKegiatan = async () => {
                        try {
                            const response = await fetch(`/api/kegiatan?limit=${limit}`, {
                                method: 'GET',
                                credentials: 'same-origin',
                                headers: {
                                    Accept: 'application/json',
                                    'X-Requested-With': 'XMLHttpRequest',
                                },
                            });

                            if (response.ok) {
                                const data = await response.json();
                                setKegiatanData(data.kegiatan ?? []);
                            } else {
                                console.error('Failed to fetch kegiatan:', response.statusText);
                            }
                        } catch (err) {
                            console.error('Failed to fetch kegiatan:', err);
                        }
                    };

                    fetchKegiatan();
                }, [limit]);

                const showDate = content.showDate !== false;
                const showDescription = content.showDescription !== false;
                const showButton = content.showButton !== false;
                const buttonText = isString(content.buttonText) ? content.buttonText : 'Lihat Detail';
                const autoplay = content.autoplay !== false;

                const limitedKegiatan = kegiatanData.slice(0, limit);

                // Fungsi untuk mendapatkan warna badge berdasarkan kategori
                const getCategoryColor = (kategori: string) => {
                    switch (kategori) {
                        case 'sosial': return 'bg-green-100 text-green-800';
                        case 'kerja_bakti': return 'bg-yellow-100 text-yellow-800';
                        case 'rapat': return 'bg-purple-100 text-purple-800';
                        case 'keamanan': return 'bg-red-100 text-red-800';
                        case 'olahraga': return 'bg-blue-100 text-blue-800';
                        case 'keagamaan': return 'bg-indigo-100 text-indigo-800';
                        default: return 'bg-gray-100 text-gray-800';
                    }
                };

                // Fungsi untuk mendapatkan warna status
                const getStatusColor = (status: string) => {
                    switch (status) {
                        case 'terjadwal': return 'bg-blue-100 text-blue-800';
                        case 'berlangsung': return 'bg-green-100 text-green-800';
                        case 'selesai': return 'bg-gray-100 text-gray-800';
                        case 'dibatalkan': return 'bg-red-100 text-red-800';
                        default: return 'bg-gray-100 text-gray-800';
                    }
                };

                return (
                    <section className={`py-16 ${className}`} style={customStyles}>
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            {/* Header */}
                            <div className="text-center mb-12">
                                {isString(content.title) && (
                                    <h2 className="text-3xl font-bold tracking-tight mb-4 text-gray-900">
                                        {content.title}
                                    </h2>
                                )}
                                {isString(content.subtitle) && (
                                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                                        {content.subtitle}
                                    </p>
                                )}
                            </div>

                            {/* Kegiatan Swiper */}
                            {limitedKegiatan.length > 0 ? (
                                <div className="relative">
                                    <Swiper
                                        modules={[Navigation, Pagination, Autoplay]}
                                        spaceBetween={24}
                                        slidesPerView={1}
                                        navigation={{
                                            nextEl: '.swiper-button-next-custom',
                                            prevEl: '.swiper-button-prev-custom',
                                        }}
                                        pagination={{
                                            clickable: true,
                                            dynamicBullets: true,
                                        }}
                                        autoplay={autoplay ? {
                                            delay: 5000,
                                            disableOnInteraction: false,
                                        } : false}
                                        breakpoints={{
                                            640: {
                                                slidesPerView: 2,
                                            },
                                            1024: {
                                                slidesPerView: 3,
                                            },
                                        }}
                                        className="kegiatan-swiper"
                                    >
                                        {limitedKegiatan.map((kegiatan: KegiatanItem) => (
                                            <SwiperSlide key={kegiatan.id}>
                                                <Card className="h-full group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border-0 shadow-md">
                                                    {/* Image Section - Only show if foto_kegiatan exists */}
                                                    {kegiatan.foto_kegiatan && (
                                                        <div className="aspect-[16/10] relative overflow-hidden rounded-t-xl">
                                                            <img
                                                                src={kegiatan.foto_kegiatan}
                                                                alt={kegiatan.judul}
                                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                                onError={(e) => {
                                                                    e.currentTarget.parentElement!.style.display = 'none';
                                                                }}
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                                            {/* Status Badge */}
                                                            <div className="absolute top-3 right-3">
                                                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(kegiatan.status)} shadow-sm`}>
                                                                    {kegiatan.status_label}
                                                                </span>
                                                            </div>

                                                            {/* Category Badge */}
                                                            <div className="absolute top-3 left-3">
                                                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(kegiatan.kategori)} shadow-sm`}>
                                                                    {kegiatan.kategori_label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}

                                                    <CardContent className="p-6">
                                                        {/* Badges for items without image */}
                                                        {!kegiatan.foto_kegiatan && (
                                                            <div className="flex gap-2 mb-4">
                                                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(kegiatan.kategori)}`}>
                                                                    {kegiatan.kategori_label}
                                                                </span>
                                                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(kegiatan.status)}`}>
                                                                    {kegiatan.status_label}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {/* Title */}
                                                        <h3 className="text-xl font-bold mb-3 text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                                            {kegiatan.judul}
                                                        </h3>

                                                        {/* Date & Time */}
                                                        {showDate && (
                                                            <div className="flex items-start text-sm text-gray-600 mb-3">
                                                                <Calendar className="w-4 h-4 mr-2 mt-0.5 text-blue-500" />
                                                                <div>
                                                                    <div className="font-medium">{kegiatan.formatted_date}</div>
                                                                    {kegiatan.formatted_time && (
                                                                        <div className="text-xs text-gray-500 mt-1">{kegiatan.formatted_time}</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Location */}
                                                        {kegiatan.lokasi && (
                                                            <div className="flex items-center text-sm text-gray-600 mb-3">
                                                                <MapPin className="w-4 h-4 mr-2 text-green-500" />
                                                                <span className="line-clamp-1">{kegiatan.lokasi}</span>
                                                            </div>
                                                        )}

                                                        {/* Description */}
                                                        {showDescription && kegiatan.deskripsi && (
                                                            <p className="text-gray-700 mb-4 line-clamp-3 text-sm leading-relaxed">
                                                                {kegiatan.deskripsi}
                                                            </p>
                                                        )}

                                                        {/* Participants */}
                                                        {kegiatan.max_peserta && (
                                                            <div className="flex items-center text-sm text-gray-600 mb-4">
                                                                <Users className="w-4 h-4 mr-2 text-purple-500" />
                                                                <span>Maks. {kegiatan.max_peserta} peserta</span>
                                                            </div>
                                                        )}

                                                        {/* Action Button */}
                                                        {showButton && (
                                                            <KegiatanDetailModal
                                                                kegiatan={kegiatan}
                                                                trigger={
                                                                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                                                                        {buttonText}
                                                                    </Button>
                                                                }
                                                            />
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>

                                    {/* Custom Navigation Buttons */}
                                    <div className="swiper-button-prev-custom absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-gray-50 border">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </div>
                                    <div className="swiper-button-next-custom absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-gray-50 border">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                        <Calendar className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Belum Ada Kegiatan</h3>
                                    <p className="text-gray-600 max-w-md mx-auto">
                                        Saat ini belum ada kegiatan yang tersedia. Silakan cek kembali nanti.
                                    </p>
                                </div>
                            )}

                            {/* View All Button */}
                            {limitedKegiatan.length > 0 && (
                                <div className="text-center mt-12">
                                    <Button asChild variant="outline" size="lg" className="px-8 py-3 border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors font-medium">
                                        <Link href="/warga/kegiatan">
                                            Lihat Semua Kegiatan
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </section>
                );
            } default:
                return (
                    <section className={`py-12 ${className}`} style={customStyles}>
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-muted-foreground">
                                Komponen tidak dikenal: {component_type}
                            </p>
                        </div>
                    </section>
                );
        }
    };

    return renderContent();
}
