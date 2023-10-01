import { Link } from '@inertiajs/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { CalendarDays, Eye, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export interface FotoKegiatanItem {
    id: number;
    judul: string;
    foto_kegiatan: string;
    tanggal_kegiatan: string;
    kategori_label: string;
    href: string;
    deskripsi?: string;
    lokasi?: string;
}

interface Props {
    items: FotoKegiatanItem[];
}

export default function FotoKegiatanSwiper({ items }: Props) {
    if (items.length === 0) return null;

    return (
        <Card className="overflow-hidden border-0 shadow-lg py-0">
            <div className="relative h-64 md:h-80">
                <Swiper
                    modules={[Autoplay]}
                    spaceBetween={0}
                    slidesPerView={1}
                    autoplay={{ delay: 5000, disableOnInteraction: false }}
                    loop={items.length > 1}
                    className="dashboard-swiper h-full rounded-lg"
                >
                    {items.map((item) => (
                        <SwiperSlide key={item.id}>
                            <Link href={item.href}>
                                <div className="relative h-full cursor-pointer group overflow-hidden rounded-lg">
                                    <img
                                        src={`/storage/${item.foto_kegiatan}`}
                                        alt={item.judul}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                                        <div className="bg-white/30 backdrop-blur-md rounded-full p-4 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                            <Eye className="h-8 w-8 text-white" />
                                        </div>
                                    </div>
                                    <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                                        <div className="space-y-3">
                                            <h2 className="text-2xl md:text-4xl font-bold leading-tight">{item.judul}</h2>
                                            {item.deskripsi && (
                                                <p className="text-sm md:text-base opacity-90 line-clamp-2 leading-relaxed">
                                                    {item.deskripsi}
                                                </p>
                                            )}
                                            <div className="flex flex-wrap gap-3 items-center">
                                                <Badge variant="secondary" className="bg-white/20 backdrop-blur-sm text-white border-white/30 px-3 py-1">
                                                    {item.kategori_label}
                                                </Badge>
                                                <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full">
                                                    <CalendarDays className="h-4 w-4" />
                                                    <span className="text-sm font-medium">
                                                        {format(new Date(item.tanggal_kegiatan), 'dd MMMM yyyy', { locale: id })}
                                                    </span>
                                                </div>
                                                {item.lokasi && (
                                                    <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full">
                                                        <MapPin className="h-4 w-4" />
                                                        <span className="text-sm font-medium">{item.lokasi}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm opacity-90 bg-black/20 backdrop-blur-sm px-3 py-2 rounded-full w-fit">
                                                <Eye className="h-4 w-4" />
                                                <span>Klik untuk melihat detail kegiatan</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </Card>
    );
}
