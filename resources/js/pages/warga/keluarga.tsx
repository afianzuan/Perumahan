import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from '@inertiajs/react';
import {
    Users,
    MapPin,
    Calendar,
    User,
    Phone,
    Mail,
    Edit,
    Crown,
    Heart,
    Baby,
    UserCheck,
    Plus,
    UserMinus,
    Car
} from 'lucide-react';
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

interface Warga {
    id: number;
    nik: string;
    nama_lengkap: string;
    jenis_kelamin: 'L' | 'P' | 'Laki-laki' | 'Perempuan';
    tempat_lahir: string;
    tanggal_lahir: string;
    agama: string;
    status_pernikahan: string;
    pekerjaan: string;
    pendidikan: string;
    status_dalam_keluarga: string;
    status_warga: string;
    no_telp?: string;
    email?: string;
    umur: number;
    user?: {
        name: string;
        email: string;
    };
}

interface KartuKeluarga {
    id: number;
    no_kk: string;
    kepala_keluarga_nik?: string;
    nama_kepala_keluarga?: string;
    alamat: string;
    rt: string;
    rw: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
    no_rumah?: string;
    blok_rumah?: string;
    status_rumah?: string;
    plat_kendaraan?: string[];
    status_kk?: string;
    tgl_pindah?: string;
}

interface Props extends PageProps {
    warga: Warga;
    anggotaKeluarga: Warga[];
    kartuKeluarga: KartuKeluarga;
    enumOptions: {
        jenisKelamin: Record<string, string>;
        statusPernikahan: Record<string, string>;
        pendidikan: Record<string, string>;
        agama: Record<string, string>;
        statusRumah: Record<string, string>;
        statusDalamKeluarga: Record<string, string>;
        statusDalamKeluargaForNewMember: Record<string, string>;
        statusWarga: Record<string, string>;
        statusKK: Record<string, string>;
    };
}

export default function KeluargaPage({ warga, anggotaKeluarga, kartuKeluarga, enumOptions }: Props) {
    const [isRemoveMemberDialogOpen, setIsRemoveMemberDialogOpen] = React.useState(false);
    const [memberToRemove, setMemberToRemove] = React.useState<{ id: number, name: string } | null>(null);

    // Helper functions for gender format conversion
    const normalizeGender = (gender: string): 'L' | 'P' => {
        if (gender === 'Laki-laki' || gender === 'L') return 'L';
        if (gender === 'Perempuan' || gender === 'P') return 'P';
        return 'L'; // default fallback
    };

    const displayGender = (gender: string): string => {
        if (gender === 'L' || gender === 'Laki-laki') return 'Laki-laki';
        if (gender === 'P' || gender === 'Perempuan') return 'Perempuan';
        return gender; // fallback to original value
    };

    // Helper functions for marital status format conversion
    const normalizeMaritalStatus = (status: string): string => {
        // Convert old format to new format
        if (status === 'Belum Kawin') return 'Belum Menikah';
        if (status === 'Kawin') return 'Menikah';
        // Already correct: 'Cerai Hidup', 'Cerai Mati'
        return status;
    };

    const displayMaritalStatus = (status: string): string => {
        // Display the migration format directly
        return status;
    };

    const [isEditingMember, setIsEditingMember] = useState(false);
    const [selectedMember, setSelectedMember] = useState<Warga | null>(null);

    // Form untuk edit anggota keluarga (hanya untuk kepala keluarga)
    const { data: memberData, setData: setMemberData, put: putMember, processing: processingMember, errors: errorsMember, reset: resetMember } = useForm({
        nama_lengkap: '',
        tempat_lahir: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
        agama: '',
        status_pernikahan: '',
        pekerjaan: '',
        pendidikan: '',
        status_dalam_keluarga: '',
        no_telp: '',
        email: '',
    });

    const isKepalaKeluarga = warga.status_dalam_keluarga === 'Kepala Keluarga';

    // Urutkan anggota keluarga berdasarkan posisi
    const sortedAnggotaKeluarga = [...anggotaKeluarga].sort((a, b) => {
        const positionOrder = {
            'Kepala Keluarga': 1,
            'Istri': 2,
            'Suami': 2, // Sejajar dengan istri
            'Anak': 3,
            'Cucu': 4,
            'Orang Tua': 5,
            'Mertua': 5,
            'Menantu': 6,
            'Saudara': 7,
            'Lainnya': 8
        };

        const aOrder = positionOrder[a.status_dalam_keluarga as keyof typeof positionOrder] || 9;
        const bOrder = positionOrder[b.status_dalam_keluarga as keyof typeof positionOrder] || 9;

        if (aOrder !== bOrder) {
            return aOrder - bOrder;
        }

        // Jika sama, urutkan berdasarkan umur (yang lebih tua duluan)
        return new Date(a.tanggal_lahir).getTime() - new Date(b.tanggal_lahir).getTime();
    });

    const getPositionIcon = (position: string) => {
        switch (position) {
            case 'Kepala Keluarga':
                return <Crown className="h-4 w-4 text-yellow-600" />;
            case 'Istri':
            case 'Suami':
                return <Heart className="h-4 w-4 text-red-600" />;
            case 'Anak':
                return <Baby className="h-4 w-4 text-blue-600" />;
            default:
                return <UserCheck className="h-4 w-4 text-gray-600" />;
        }
    };

    const getPositionBadge = (position: string) => {
        const variants = {
            'Kepala Keluarga': 'default',
            'Istri': 'secondary',
            'Suami': 'secondary',
            'Anak': 'outline',
            'Cucu': 'outline',
            'Orang Tua': 'destructive',
            'Mertua': 'destructive',
            'Menantu': 'secondary',
            'Saudara': 'outline',
            'Lainnya': 'outline'
        } as const;

        return (
            <Badge variant={variants[position as keyof typeof variants] || 'outline'} className="flex items-center gap-1">
                {getPositionIcon(position)}
                {position}
            </Badge>
        );
    };

    const handleEditMember = () => {
        if (!selectedMember) return;

        putMember(route('warga.keluarga.update-member', selectedMember.id), {
            onSuccess: () => {
                setIsEditingMember(false);
                setSelectedMember(null);
                resetMember();
            },
        });
    };

    const openEditMember = (member: Warga) => {
        setSelectedMember(member);
        setMemberData({
            nama_lengkap: member.nama_lengkap,
            tempat_lahir: member.tempat_lahir,
            tanggal_lahir: member.tanggal_lahir,
            jenis_kelamin: normalizeGender(member.jenis_kelamin),
            agama: member.agama,
            status_pernikahan: normalizeMaritalStatus(member.status_pernikahan),
            pekerjaan: member.pekerjaan,
            pendidikan: member.pendidikan,
            status_dalam_keluarga: member.status_dalam_keluarga,
            no_telp: member.no_telp || '',
            email: member.email || '',
        });
        setIsEditingMember(true);
    };

    const handleRemoveMember = (member: Warga) => {
        setMemberToRemove({ id: member.id, name: member.nama_lengkap });
        setIsRemoveMemberDialogOpen(true);
    };

    const confirmRemoveMember = () => {
        if (!memberToRemove) return;

        router.delete(route('warga.keluarga.remove-member', memberToRemove.id), {
            onSuccess: () => {
                setIsRemoveMemberDialogOpen(false);
                setMemberToRemove(null);
            },
        });
    };

    return (
        <AppLayout>
            <Head title="Data Keluarga" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Data Keluarga</h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap tentang kartu keluarga dan anggota keluarga
                        </p>
                    </div>
                </div>

                {/* Kartu Keluarga Info */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Data Kartu Keluarga
                        </CardTitle>
                        {isKepalaKeluarga && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.visit(route('warga.keluarga.edit', kartuKeluarga.id))}
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit KK
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Informasi Utama KK */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Nomor Kartu Keluarga</label>
                                    <p className="text-lg font-mono mt-1 p-2 bg-gray-50 rounded border">{kartuKeluarga?.no_kk}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Kepala Keluarga</label>
                                    <p className="text-lg font-medium mt-1">{kartuKeluarga?.nama_kepala_keluarga}</p>
                                </div>
                                {kartuKeluarga?.kepala_keluarga_nik && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">NIK Kepala Keluarga</label>
                                        <p className="text-sm font-mono mt-1 p-2 bg-gray-50 rounded border">{kartuKeluarga.kepala_keluarga_nik}</p>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">RT / RW</label>
                                    <p className="text-lg mt-1">RT {kartuKeluarga?.rt} / RW {kartuKeluarga?.rw}</p>
                                </div>
                                {kartuKeluarga?.blok_rumah && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Blok Rumah</label>
                                        <p className="text-lg mt-1 font-semibold text-orange-600">{kartuKeluarga.blok_rumah}</p>
                                    </div>
                                )}
                                {kartuKeluarga?.no_rumah && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Nomor Rumah</label>
                                        <p className="text-lg mt-1">{kartuKeluarga.no_rumah}</p>
                                    </div>
                                )}
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Kode Pos</label>
                                    <p className="text-lg mt-1">{kartuKeluarga?.kode_pos}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Jumlah Anggota Keluarga</label>
                                    <p className="text-lg font-semibold mt-1 text-blue-600">{sortedAnggotaKeluarga.length} orang</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Alamat Lengkap */}
                        <div>
                            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
                                <MapPin className="h-4 w-4" />
                                Alamat Lengkap
                            </label>
                            <div className="space-y-2 p-4 bg-gray-50 rounded-lg border">
                                <p className="text-base font-medium">{kartuKeluarga?.alamat}</p>
                                <div className="grid md:grid-cols-2 gap-4 mt-3">
                                    <div>
                                        <span className="text-sm text-muted-foreground">Kelurahan/Desa:</span>
                                        <p className="font-medium">{kartuKeluarga?.kelurahan}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Kecamatan:</span>
                                        <p className="font-medium">{kartuKeluarga?.kecamatan}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Kota/Kabupaten:</span>
                                        <p className="font-medium">{kartuKeluarga?.kota}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Provinsi:</span>
                                        <p className="font-medium">{kartuKeluarga?.provinsi}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Informasi Properti dan Status */}
                        {(kartuKeluarga?.status_rumah || kartuKeluarga?.status_kk || (kartuKeluarga?.plat_kendaraan && kartuKeluarga.plat_kendaraan.length > 0)) && (
                            <>
                                <Separator />
                                <div className="grid md:grid-cols-2 gap-6">
                                    {kartuKeluarga?.status_rumah && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Status Rumah</label>
                                            <p className="text-base font-medium mt-1 capitalize">{kartuKeluarga.status_rumah}</p>
                                        </div>
                                    )}
                                    {kartuKeluarga?.status_kk && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Status KK</label>
                                            <p className="text-base font-medium mt-1">{kartuKeluarga.status_kk}</p>
                                        </div>
                                    )}
                                </div>

                                {kartuKeluarga?.plat_kendaraan && kartuKeluarga.plat_kendaraan.length > 0 && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                                            <Car className="h-4 w-4" />
                                            Plat Kendaraan Terdaftar
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {kartuKeluarga.plat_kendaraan.map((plat, index) => (
                                                <Badge key={index} variant="outline" className="font-mono text-sm px-3 py-1">
                                                    {plat}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Bagan Keluarga */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Bagan Keluarga ({sortedAnggotaKeluarga.length} anggota)
                        </CardTitle>
                        {isKepalaKeluarga && (
                             <Button asChild variant="outline" size="sm">
                                <Link href={route('warga.keluarga.add-member.create')}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Tambah Anggota
                                </Link>
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {sortedAnggotaKeluarga.map((anggota) => (
                                <div key={anggota.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src="" />
                                            <AvatarFallback className={displayGender(anggota.jenis_kelamin) === 'Laki-laki' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}>
                                                {anggota.nama_lengkap.split(' ').map(n => n[0]).join('').toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-medium">{anggota.nama_lengkap}</h3>
                                                {getPositionBadge(anggota.status_dalam_keluarga)}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <User className="h-3 w-3" />
                                                    {displayGender(anggota.jenis_kelamin)}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {anggota.umur} tahun
                                                </span>
                                                {anggota.no_telp && (
                                                    <span className="flex items-center gap-1">
                                                        <Phone className="h-3 w-3" />
                                                        {anggota.no_telp}
                                                    </span>
                                                )}
                                                {anggota.email && (
                                                    <span className="flex items-center gap-1">
                                                        <Mail className="h-3 w-3" />
                                                        {anggota.email}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {anggota.pekerjaan} | {anggota.pendidikan} | {displayMaritalStatus(anggota.status_pernikahan)}
                                            </p>
                                        </div>
                                    </div>
                                    {isKepalaKeluarga && anggota.id !== warga.id && (
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => openEditMember(anggota)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleRemoveMember(anggota)}
                                            >
                                                <UserMinus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Dialog Edit Anggota Keluarga */}
                <Dialog open={isEditingMember} onOpenChange={setIsEditingMember}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Edit Data Anggota Keluarga</DialogTitle>
                            <DialogDescription>
                                Edit data {selectedMember?.nama_lengkap}. Hanya kepala keluarga yang dapat mengedit data anggota keluarga.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
                                    <Input
                                        id="nama_lengkap"
                                        value={memberData.nama_lengkap}
                                        onChange={(e) => setMemberData('nama_lengkap', e.target.value)}
                                    />
                                    {errorsMember.nama_lengkap && <p className="text-sm text-red-600">{errorsMember.nama_lengkap}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="jenis_kelamin">Jenis Kelamin *</Label>
                                    <Select value={memberData.jenis_kelamin} onValueChange={(value) => setMemberData('jenis_kelamin', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="L">Laki-laki</SelectItem>
                                            <SelectItem value="P">Perempuan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errorsMember.jenis_kelamin && <p className="text-sm text-red-600">{errorsMember.jenis_kelamin}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="tempat_lahir">Tempat Lahir *</Label>
                                    <Input
                                        id="tempat_lahir"
                                        value={memberData.tempat_lahir}
                                        onChange={(e) => setMemberData('tempat_lahir', e.target.value)}
                                    />
                                    {errorsMember.tempat_lahir && <p className="text-sm text-red-600">{errorsMember.tempat_lahir}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
                                    <Input
                                        id="tanggal_lahir"
                                        type="date"
                                        value={memberData.tanggal_lahir}
                                        onChange={(e) => setMemberData('tanggal_lahir', e.target.value)}
                                    />
                                    {errorsMember.tanggal_lahir && <p className="text-sm text-red-600">{errorsMember.tanggal_lahir}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="agama">Agama *</Label>
                                    <Select value={memberData.agama} onValueChange={(value) => setMemberData('agama', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.agama).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errorsMember.agama && <p className="text-sm text-red-600">{errorsMember.agama}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="status_pernikahan">Status Pernikahan *</Label>
                                    <Select value={memberData.status_pernikahan} onValueChange={(value) => setMemberData('status_pernikahan', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.statusPernikahan).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errorsMember.status_pernikahan && <p className="text-sm text-red-600">{errorsMember.status_pernikahan}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="pekerjaan">Pekerjaan *</Label>
                                    <Input
                                        id="pekerjaan"
                                        value={memberData.pekerjaan}
                                        onChange={(e) => setMemberData('pekerjaan', e.target.value)}
                                    />
                                    {errorsMember.pekerjaan && <p className="text-sm text-red-600">{errorsMember.pekerjaan}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="pendidikan">Pendidikan *</Label>
                                    <Select value={memberData.pendidikan} onValueChange={(value) => setMemberData('pendidikan', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.pendidikan).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errorsMember.pendidikan && <p className="text-sm text-red-600">{errorsMember.pendidikan}</p>}
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="status_dalam_keluarga">Status dalam Keluarga *</Label>
                                <Select value={memberData.status_dalam_keluarga} onValueChange={(value) => setMemberData('status_dalam_keluarga', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(enumOptions.statusDalamKeluarga).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errorsMember.status_dalam_keluarga && <p className="text-sm text-red-600">{errorsMember.status_dalam_keluarga}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="no_telp">No. Telepon</Label>
                                    <Input
                                        id="no_telp"
                                        value={memberData.no_telp}
                                        onChange={(e) => setMemberData('no_telp', e.target.value)}
                                    />
                                    {errorsMember.no_telp && <p className="text-sm text-red-600">{errorsMember.no_telp}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={memberData.email}
                                        onChange={(e) => setMemberData('email', e.target.value)}
                                    />
                                    {errorsMember.email && <p className="text-sm text-red-600">{errorsMember.email}</p>}
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditingMember(false)}>
                                Batal
                            </Button>
                            <Button onClick={handleEditMember} disabled={processingMember}>
                                {processingMember ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Confirmation Modal for Removing Member */}
                <ConfirmationModal
                    open={isRemoveMemberDialogOpen}
                    onOpenChange={setIsRemoveMemberDialogOpen}
                    title="Keluarkan Anggota Keluarga"
                    description={`Apakah Anda yakin ingin mengeluarkan ${memberToRemove?.name} dari kartu keluarga? Tindakan ini tidak dapat dibatalkan.`}
                    confirmText="Ya, Keluarkan"
                    cancelText="Batal"
                    variant="destructive"
                    onConfirm={confirmRemoveMember}
                />
            </div>
        </AppLayout>
    );
}
