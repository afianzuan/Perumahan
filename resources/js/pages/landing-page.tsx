import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PageSection } from '@/types/page-builder';
import SectionRenderer from '@/components/section-renderer';
import {
    Menu,
    X,
} from 'lucide-react';
import { type SharedData } from '@/types';

interface Props {
    sections?: PageSection[];
    stats?: {
        kartu_keluarga: number;
        warga: number;
        surat: number;
        pengumuman: number;
    };
    landingData?: object; // For fallback legacy data
}; export default function PageBuilderLanding({ sections = [], stats = { kartu_keluarga: 0, warga: 0, surat: 0, pengumuman: 0 } }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    // Sort sections by sort_order
    const sortedSections = [...(sections || [])].sort((a, b) => a.sort_order - b.sort_order);

    return (
        <>
            <Head title="Perumahan Villa Windaro Permai">
                <meta name="description" content="Inovasi digital untuk administrasi perumahan yang lebih efisien dan modern." />
                <meta name="keywords" content="perumahan, manajemen, villa windaro permai, administrasi, warga" />
                <meta property="og:title" content="Perumahan Villa Windaro Permai" />
                <meta property="og:description" content="Inovasi digital untuk administrasi perumahan yang lebih efisien dan modern." />
                <meta property="og:type" content="website" />
            </Head>

            <div className="min-h-screen bg-background" >
                {/* Navigation */}
                <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <div className="flex items-center">
                                <img
                                    src="/assets/logo.png"
                                    alt="Logo Perumahan Villa Windaro Permai"
                                    className="h-10 w-10"
                                />
                                <div className="ml-3">
                                    <h1 className="text-lg font-semibold text-foreground">
                                        Perumahan Puri Indah
                                    </h1>
                                </div>
                            </div>

                            {/* Desktop Navigation */}
                            <div className="hidden md:block">
                                <div className="ml-10 flex items-center space-x-4">
                                    <a href="#beranda" className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium">
                                        Beranda
                                    </a>
                                    <a href="#tentang" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium">
                                        Tentang
                                    </a>
                                    <a href="#layanan" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium">
                                        Layanan
                                    </a>
                                    <a href="#kegiatan" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium">
                                        Kegiatan
                                    </a>
                                    <a href="#kontak" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium">
                                        Kontak
                                    </a>
                                    {auth.user ? (
                                        <Link href={route('dashboard')}>
                                            <Button>Dashboard</Button>
                                        </Link>
                                    ) : (
                                        <div className="flex items-center space-x-2">
                                            <Link href={route('login')}>
                                                <Button variant="ghost">Masuk</Button>
                                            </Link>
                                            <Link href={route('register')}>
                                                <Button>Daftar</Button>
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Mobile menu button */}
                            <div className="md:hidden">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                >
                                    {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                                </Button>
                            </div>
                        </div>

                        {/* Mobile Navigation */}
                        {mobileMenuOpen && (
                            <div className="md:hidden">
                                <div className="px-2 pt-2 pb-3 space-y-1 border-t">
                                    <a href="#beranda" className="block px-3 py-2 text-base font-medium text-foreground">
                                        Beranda
                                    </a>
                                    <a href="#tentang" className="block px-3 py-2 text-base font-medium text-muted-foreground">
                                        Tentang
                                    </a>
                                    <a href="#layanan" className="block px-3 py-2 text-base font-medium text-muted-foreground">
                                        Layanan
                                    </a>
                                    <a href="#kegiatan" className="block px-3 py-2 text-base font-medium text-muted-foreground">
                                        Kegiatan
                                    </a>
                                    <a href="#kontak" className="block px-3 py-2 text-base font-medium text-muted-foreground">
                                        Kontak
                                    </a>
                                    <div className="px-3 py-2 space-y-2">
                                        {auth.user ? (
                                            <Link href={route('dashboard')}>
                                                <Button className="w-full">Dashboard</Button>
                                            </Link>
                                        ) : (
                                            <>
                                                <Link href={route('login')}>
                                                    <Button variant="ghost" className="w-full">Masuk</Button>
                                                </Link>
                                                <Link href={route('register')}>
                                                    <Button className="w-full">Daftar</Button>
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </nav>

                {/* Dynamic Content from Page Builder */}
                <main>
                    {sortedSections.length > 0 ? (
                        <>
                            {sortedSections.map((section) => (
                                <SectionRenderer
                                    key={section.id}
                                    section={section}
                                />
                            ))}
                        </>
                    ) : (
                        <>
                            <DefaultLandingContent stats={stats} />
                        </>
                    )}
                </main>

                {/* Footer */}
                <footer className="bg-gray-900 text-white py-12">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <div className="col-span-1 md:col-span-2">
                                <div className="flex items-center mb-4">
                                    <img
                                        src="/assets/logo.png"
                                        alt="Logo Perumahan Villa Windaro Permai"
                                        className="h-10 w-10"
                                    />
                                    <div className="ml-3">
                                        <h3 className="text-lg font-semibold">
                                            Perumahan Villa Windaro Permai
                                        </h3>
                                    </div>
                                </div>
                                <p className="text-gray-300 mb-4">
                                    Inovasi digital untuk administrasi perumahan yang lebih efisien dan modern.
                                </p>
                                <div className="text-sm text-gray-400">
                                    <p>Jumlah Kartu Keluarga: {stats?.kartu_keluarga || 0}</p>
                                    <p>Jumlah Warga: {stats?.warga || 0}</p>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-lg font-semibold mb-4">Menu</h4>
                                <ul className="space-y-2">
                                    <li><a href="#beranda" className="text-gray-300 hover:text-white">Beranda</a></li>
                                    <li><a href="#tentang" className="text-gray-300 hover:text-white">Tentang</a></li>
                                    <li><a href="#layanan" className="text-gray-300 hover:text-white">Layanan</a></li>
                                    <li><a href="#kegiatan" className="text-gray-300 hover:text-white">Kegiatan</a></li>
                                    <li><a href="#kontak" className="text-gray-300 hover:text-white">Kontak</a></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="text-lg font-semibold mb-4">Layanan</h4>
                                <ul className="space-y-2">
                                    <li><a href="#" className="text-gray-300 hover:text-white">Administrasi Surat</a></li>
                                    <li><a href="#" className="text-gray-300 hover:text-white">Pembayaran Iuran</a></li>
                                    <li><a href="#" className="text-gray-300 hover:text-white">Pengaduan</a></li>
                                    <li><a href="#" className="text-gray-300 hover:text-white">Pengumuman</a></li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-300">
                            <p>&copy; 2025 Perumahan Villa Windaro Permai. Semua hak cipta dilindungi.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

// Default content when no sections are available
function DefaultLandingContent({ stats }: { stats: Props['stats'] }) {
    return (
        <div className="py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 text-gray-900">
                    Selamat Datang di Perumahan Villa Windaro Permai
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                    Sistem manajemen perumahan modern yang memudahkan warga dalam mengurus administrasi perumahan.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                    <Link href={route('login')}>
                        <Button size="lg" className="px-8 py-3">
                            Masuk Sistem
                        </Button>
                    </Link>
                    <Link href={route('register')}>
                        <Button variant="outline" size="lg" className="px-8 py-3">
                            Daftar Akun
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div className="p-6 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-blue-600">{stats?.kartu_keluarga || 0}</div>
                        <div className="text-sm text-gray-600">Kartu Keluarga</div>
                    </div>
                    <div className="p-6 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-green-600">{stats?.warga || 0}</div>
                        <div className="text-sm text-gray-600">Warga</div>
                    </div>
                    <div className="p-6 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-purple-600">{stats?.surat || 0}</div>
                        <div className="text-sm text-gray-600">Jenis Surat</div>
                    </div>
                    <div className="p-6 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-orange-600">{stats?.pengumuman || 0}</div>
                        <div className="text-sm text-gray-600">Pengumuman</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
