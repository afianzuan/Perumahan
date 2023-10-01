<?php

namespace Database\Seeders;

use App\Models\KategoriSurat;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class KategoriSuratSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear existing data if needed (optional)
        // KategoriSurat::truncate();

        $defaultHeader = '<div style="display: flex; align-items: center; margin-bottom: 20px; padding: 20px 0;">
            <div style="flex: 0 0 120px; margin-right: 30px;">
                <img src="' . asset('assets/logo.png') . '" alt="Logo Perumahan" style="width: 100px; height: 100px; object-fit: contain;">
            </div>
            <div style="flex: 1; text-align: center;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #2c3e50; margin-bottom: 8px;">
                    PERUMAHAN VILLA WISDORO PERMAI
                </h1>
                <p style="margin: 0; font-size: 14px; color: #555; line-height: 1.6;">
                    Jl. Villa Wisdoro Permai, Kelurahan Delima<br>
                    Kecamatan Binawidya, Kota Pekanbaru, Riau 28292<br>
                    Telp: (0761) 123456 | Email: info@villawisdoro.com
                </p>
            </div>
        </div>
        <hr style="border: none; border-top: 3px solid #2c3e50; margin: 0 0 30px 0;">';

        $defaultBody = '<div style="margin: 30px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
                <div style="flex: 1;">
                    <p style="margin: 5px 0; line-height: 1.6;">
                        <strong>Nomor:</strong> [nomor_surat]<br>
                        <strong>Lampiran:</strong> -<br>
                        <strong>Perihal:</strong> [perihal]
                    </p>
                </div>
                <div style="flex: 1; text-align: right;">
                    <p style="margin: 5px 0; line-height: 1.6;">
                        Pekanbaru, [tanggal]<br><br>
                        Kepada Yth.<br>
                        [kepada]<br>
                        Di Tempat
                    </p>
                </div>
            </div>

            <div style="margin: 30px 0;">
                <p style="text-align: justify; line-height: 1.8; margin-bottom: 20px;">
                    Assalamu\'alaikum warahmatullahi wabarakatuh
                </p>

                <p style="text-align: justify; line-height: 1.8; margin-bottom: 20px;">
                    Yang bertanda tangan di bawah ini:
                </p>

                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 5px 10px; width: 150px; vertical-align: top;">Nama</td>
                        <td style="padding: 5px 10px; width: 20px;">:</td>
                        <td style="padding: 5px 10px;">[nama_rt]</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 10px; vertical-align: top;">Jabatan</td>
                        <td style="padding: 5px 10px;">:</td>
                        <td style="padding: 5px 10px;">[jabatan_rt]</td>
                    </tr>
                </table>

                <p style="text-align: justify; line-height: 1.8; margin: 20px 0;">
                    Dengan ini menerangkan bahwa:
                </p>

                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 5px 10px; width: 150px; vertical-align: top;">Nama</td>
                        <td style="padding: 5px 10px; width: 20px;">:</td>
                        <td style="padding: 5px 10px;">[nama]</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 10px; vertical-align: top;">NIK</td>
                        <td style="padding: 5px 10px;">:</td>
                        <td style="padding: 5px 10px;">[nik]</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 10px; vertical-align: top;">Alamat</td>
                        <td style="padding: 5px 10px;">:</td>
                        <td style="padding: 5px 10px;">[alamat]</td>
                    </tr>
                </table>
            </div>
        </div>';

        $defaultFooter = '<div style="margin-top: 50px;">
            <p style="text-align: justify; line-height: 1.8; margin-bottom: 30px;">
                Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.
            </p>

            <p style="text-align: justify; line-height: 1.8; margin-bottom: 40px;">
                Wassalamu\'alaikum warahmatullahi wabarakatuh
            </p>

            <div style="display: flex; justify-content: space-between; margin-top: 40px;">
                <div style="flex: 1;"></div>
                <div style="flex: 1; text-align: center;">
                    <p style="margin: 5px 0; line-height: 1.6;">
                        Pekanbaru, [tanggal]<br>
                        Hormat kami,
                    </p>
                    <div style="margin: 60px 0 20px 0;">
                        <p style="margin: 0; font-weight: bold; text-decoration: underline;">
                            Pengurus Perumahan Villa Windaro Permai
                        </p>
                    </div>
                </div>
            </div>
        </div>';

        $letterClosing = '<div style="margin-top: 30px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px;">
            <p style="margin: 0;">Pengurus Perumahan Villa Wisdoro Permai</p>
        </div>';

        // Kategori surat yang disesuaikan dengan kebutuhan perumahan modern
        $kategoriSurat = [
            // 1. Surat Keterangan Domisili
            [
                'nama_kategori' => 'Surat Keterangan Domisili',
                'deskripsi' => 'Surat keterangan untuk membuktikan domisili warga di perumahan',
                'template_surat' => 'Template surat keterangan domisili warga',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Adalah benar bahwa warga tersebut di atas berdomisili di lingkungan Perumahan Villa Wisdoro Permai dan terdaftar sebagai warga yang aktif.</p>
                <p>Surat keterangan domisili ini dibuat untuk keperluan: <strong>[KEPERLUAN]</strong></p>
                <p>Demikian surat keterangan domisili ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama lengkap warga',
                    'nik' => 'Nomor Induk Kependudukan',
                    'alamat' => 'Alamat lengkap di perumahan',
                    'tanggal_lahir' => 'Tanggal lahir warga',
                    'jenis_kelamin' => 'Jenis kelamin',
                    'pekerjaan' => 'Pekerjaan warga',
                    'keperluan' => 'Keperluan surat',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 2. Surat Rekomendasi Usaha
            [
                'nama_kategori' => 'Surat Rekomendasi Usaha',
                'deskripsi' => 'Surat rekomendasi untuk ijin usaha di lingkungan perumahan',
                'template_surat' => 'Template surat rekomendasi usaha',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Memberikan rekomendasi kepada warga tersebut di atas untuk menjalankan usaha di lingkungan perumahan dengan ketentuan:</p>
                <table class="data-table" style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Jenis Usaha</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[JENIS_USAHA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lokasi Usaha</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LOKASI_USAHA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jam Operasional</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JAM_OPERASIONAL]</td>
                    </tr>
                </table>
                <p>Rekomendasi ini diberikan dengan syarat tidak mengganggu ketertiban dan kenyamanan warga perumahan.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama lengkap warga',
                    'nik' => 'Nomor Induk Kependudukan',
                    'alamat' => 'Alamat lengkap di perumahan',
                    'jenis_usaha' => 'Jenis usaha yang dijalankan',
                    'lokasi_usaha' => 'Lokasi usaha di perumahan',
                    'jam_operasional' => 'Jam operasional usaha',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 3. Surat Keterangan Tidak Mampu
            [
                'nama_kategori' => 'Surat Keterangan Tidak Mampu',
                'deskripsi' => 'Surat keterangan kondisi ekonomi tidak mampu',
                'template_surat' => 'Template surat keterangan tidak mampu',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Menerangkan bahwa warga tersebut di atas adalah benar warga yang berdomisili di lingkungan kami dan berdasarkan pengamatan serta informasi yang kami peroleh, yang bersangkutan termasuk dalam kategori keluarga tidak mampu/kurang mampu secara ekonomi.</p>
                <table class="data-table" style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Pekerjaan</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[PEKERJAAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Penghasilan</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[PENGHASILAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jumlah Tanggungan</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JUMLAH_TANGGUNGAN]</td>
                    </tr>
                </table>
                <p>Surat keterangan ini dibuat untuk keperluan: <strong>[KEPERLUAN]</strong></p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama lengkap warga',
                    'nik' => 'Nomor Induk Kependudukan',
                    'alamat' => 'Alamat lengkap di perumahan',
                    'pekerjaan' => 'Pekerjaan warga',
                    'penghasilan' => 'Penghasilan per bulan',
                    'jumlah_tanggungan' => 'Jumlah anggota keluarga',
                    'keperluan' => 'Keperluan surat',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 4. Template telah diperbaiki dan dipindahkan ke bagian bawah untuk konsistensi

            // 5. Surat Keterangan Kelahiran
            [
                'nama_kategori' => 'Surat Keterangan Kelahiran',
                'deskripsi' => 'Surat keterangan kelahiran bayi di lingkungan perumahan',
                'template_surat' => 'Template surat keterangan kelahiran',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini menerangkan bahwa telah lahir seorang bayi dengan keterangan sebagai berikut:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Nama Bayi</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_BAYI]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jenis Kelamin</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JENIS_KELAMIN_BAYI]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Lahir</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_LAHIR]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tempat Lahir</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TEMPAT_LAHIR]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Nama Ayah</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_AYAH]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Nama Ibu</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_IBU]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Alamat Orang Tua</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[ALAMAT_ORANGTUA]</td>
                    </tr>
                </table>
                <p>Surat keterangan kelahiran ini dibuat untuk keperluan: <strong>[KEPERLUAN]</strong></p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama pelapor',
                    'nik' => 'NIK pelapor',
                    'alamat' => 'Alamat pelapor',
                    'nama_bayi' => 'Nama lengkap bayi',
                    'jenis_kelamin_bayi' => 'Jenis kelamin bayi (Laki-laki/Perempuan)',
                    'tanggal_lahir' => 'Tanggal lahir bayi',
                    'tempat_lahir' => 'Tempat lahir bayi',
                    'nama_ayah' => 'Nama lengkap ayah',
                    'nama_ibu' => 'Nama lengkap ibu',
                    'alamat_orangtua' => 'Alamat lengkap orang tua',
                    'keperluan' => 'Keperluan surat',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 6. Surat Keterangan Kematian
            [
                'nama_kategori' => 'Surat Keterangan Kematian',
                'deskripsi' => 'Surat keterangan kematian warga perumahan',
                'template_surat' => 'Template surat keterangan kematian',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini menerangkan bahwa telah meninggal dunia seorang warga dengan keterangan sebagai berikut:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Nama Almarhum/Almarhumah</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_ALMARHUM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">NIK</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[NIK_ALMARHUM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jenis Kelamin</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JENIS_KELAMIN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Umur</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[UMUR] tahun</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Meninggal</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_MENINGGAL]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tempat Meninggal</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TEMPAT_MENINGGAL]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Sebab Kematian</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[SEBAB_KEMATIAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Alamat Terakhir</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[ALAMAT_TERAKHIR]</td>
                    </tr>
                </table>
                <p>Surat keterangan kematian ini dibuat untuk keperluan: <strong>[KEPERLUAN]</strong></p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama pelapor',
                    'nik' => 'NIK pelapor',
                    'alamat' => 'Alamat pelapor',
                    'nama_almarhum' => 'Nama lengkap almarhum/almarhumah',
                    'nik_almarhum' => 'NIK almarhum/almarhumah',
                    'jenis_kelamin' => 'Jenis kelamin (Laki-laki/Perempuan)',
                    'umur' => 'Umur saat meninggal',
                    'tanggal_meninggal' => 'Tanggal meninggal dunia',
                    'tempat_meninggal' => 'Tempat meninggal dunia',
                    'sebab_kematian' => 'Sebab/penyebab kematian',
                    'alamat_terakhir' => 'Alamat terakhir almarhum',
                    'keperluan' => 'Keperluan surat',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 7. Surat Izin Acara
            [
                'nama_kategori' => 'Surat Izin Acara',
                'deskripsi' => 'Surat permohonan izin mengadakan acara di lingkungan perumahan',
                'template_surat' => 'Template surat izin acara',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini mengajukan permohonan izin untuk mengadakan acara di lingkungan perumahan dengan keterangan sebagai berikut:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Nama Acara</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_ACARA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jenis Acara</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JENIS_ACARA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Acara</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_ACARA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Waktu Acara</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[WAKTU_ACARA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lokasi/Tempat</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LOKASI_ACARA]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jumlah Peserta</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JUMLAH_PESERTA] orang</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Penanggung Jawab</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[PENANGGUNG_JAWAB]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Kontak PJ</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[KONTAK_PJ]</td>
                    </tr>
                </table>
                <p>Kami berkomitmen untuk menjaga ketertiban dan kebersihan selama acara berlangsung serta tidak mengganggu kenyamanan warga perumahan.</p>
                <p>Demikian permohonan izin acara ini, atas perhatian dan izin yang diberikan kami ucapkan terima kasih.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama pemohon',
                    'nik' => 'NIK pemohon',
                    'alamat' => 'Alamat pemohon',
                    'nama_acara' => 'Nama acara yang diselenggarakan',
                    'jenis_acara' => 'Jenis acara (pernikahan, syukuran, dll)',
                    'tanggal_acara' => 'Tanggal pelaksanaan acara',
                    'waktu_acara' => 'Waktu pelaksanaan acara',
                    'lokasi_acara' => 'Lokasi/tempat acara',
                    'jumlah_peserta' => 'Perkiraan jumlah peserta',
                    'penanggung_jawab' => 'Nama penanggung jawab acara',
                    'kontak_pj' => 'Nomor kontak penanggung jawab',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // 8. Surat Peminjaman Tempat
            [
                'nama_kategori' => 'Surat Peminjaman Tempat',
                'deskripsi' => 'Surat permohonan peminjaman fasilitas umum perumahan',
                'template_surat' => 'Template surat peminjaman tempat',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini mengajukan permohonan peminjaman fasilitas umum perumahan dengan keterangan sebagai berikut:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Fasilitas yang Dipinjam</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_FASILITAS]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lokasi Fasilitas</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LOKASI_FASILITAS]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Peminjaman</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_PINJAM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Waktu Peminjaman</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[WAKTU_PINJAM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lama Peminjaman</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LAMA_PINJAM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Keperluan</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[KEPERLUAN_PINJAM]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Jumlah Peserta</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[JUMLAH_PESERTA] orang</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Penanggung Jawab</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[PENANGGUNG_JAWAB]</td>
                    </tr>
                </table>
                <p>Kami berkomitmen untuk menjaga kebersihan dan keutuhan fasilitas yang dipinjam serta mengembalikan dalam kondisi semula setelah selesai digunakan.</p>
                <p>Demikian permohonan peminjaman fasilitas ini, atas perhatian dan izin yang diberikan kami ucapkan terima kasih.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama pemohon',
                    'nik' => 'NIK pemohon',
                    'alamat' => 'Alamat pemohon',
                    'nama_fasilitas' => 'Nama fasilitas yang dipinjam',
                    'lokasi_fasilitas' => 'Lokasi fasilitas',
                    'tanggal_pinjam' => 'Tanggal peminjaman',
                    'waktu_pinjam' => 'Waktu peminjaman',
                    'lama_pinjam' => 'Lama peminjaman (contoh: 3 jam)',
                    'keperluan_pinjam' => 'Keperluan peminjaman',
                    'jumlah_peserta' => 'Jumlah orang yang akan menggunakan',
                    'penanggung_jawab' => 'Nama penanggung jawab',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT'
                ])
            ],

            // Pengaduan yang sudah diperbaiki format table-nya untuk PDF
            [
                'nama_kategori' => 'Pengaduan Lingkungan - Keamanan',
                'deskripsi' => 'Pengaduan terkait masalah keamanan lingkungan',
                'template_surat' => 'Template pengaduan masalah keamanan',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini kami sampaikan pengaduan terkait masalah keamanan lingkungan:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Jenis Pengaduan</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">Masalah Keamanan</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lokasi</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LOKASI_PENGADUAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Kejadian</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_KEJADIAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Deskripsi Masalah</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[DESKRIPSI_PENGADUAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tingkat Urgency</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[PRIORITAS]</td>
                    </tr>
                </table>
                <p>Mohon untuk segera ditindaklanjuti pengaduan ini demi keamanan dan kenyamanan seluruh warga perumahan.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama lengkap pelapor',
                    'nik' => 'Nomor Induk Kependudukan pelapor',
                    'alamat' => 'Alamat lengkap pelapor',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'perihal' => 'Perihal surat',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT',
                    'jenis_pengaduan' => 'Masalah Keamanan',
                    'lokasi_pengaduan' => 'Lokasi masalah keamanan',
                    'tanggal_kejadian' => 'Tanggal kejadian',
                    'deskripsi_pengaduan' => 'Deskripsi masalah keamanan',
                    'prioritas' => 'Tingkat prioritas pengaduan'
                ])
            ],
            [
                'nama_kategori' => 'Pengaduan Lingkungan - Fasilitas',
                'deskripsi' => 'Pengaduan terkait masalah fasilitas umum',
                'template_surat' => 'Template pengaduan masalah fasilitas',
                'is_active' => true,
                'template_header' => $defaultHeader,
                'template_body' => $defaultBody . '<p>Dengan ini kami sampaikan pengaduan terkait masalah fasilitas umum:</p>
                <table style="margin: 20px 0; border-collapse: collapse; width: 100%;">
                    <tr>
                        <td style="padding: 8px 12px; width: 200px; vertical-align: top;">Jenis Pengaduan</td>
                        <td style="padding: 8px 12px; width: 20px;">:</td>
                        <td style="padding: 8px 12px;">Masalah Fasilitas</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Fasilitas</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[NAMA_FASILITAS]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Lokasi</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[LOKASI_PENGADUAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Tanggal Kejadian</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[TANGGAL_KEJADIAN]</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 12px; vertical-align: top;">Kondisi Kerusakan</td>
                        <td style="padding: 8px 12px;">:</td>
                        <td style="padding: 8px 12px;">[DESKRIPSI_PENGADUAN]</td>
                    </tr>
                </table>
                <p>Mohon untuk segera diperbaiki fasilitas tersebut untuk kenyamanan bersama seluruh warga perumahan.</p>',
                'template_footer' => $defaultFooter,
                'use_official_letterhead' => true,
                'template_type' => 'official',
                'paper_size' => 'A4',
                'orientation' => 'portrait',
                'template_variables' => json_encode([
                    'nama' => 'Nama lengkap pelapor',
                    'nik' => 'Nomor Induk Kependudukan pelapor',
                    'alamat' => 'Alamat lengkap pelapor',
                    'tanggal' => 'Tanggal surat otomatis',
                    'nomor_surat' => 'Nomor surat otomatis',
                    'perihal' => 'Perihal surat',
                    'nama_rt' => 'Nama ketua RT',
                    'jabatan_rt' => 'Jabatan ketua RT',
                    'jenis_pengaduan' => 'Masalah Fasilitas',
                    'nama_fasilitas' => 'Nama fasilitas yang bermasalah',
                    'lokasi_pengaduan' => 'Lokasi fasilitas',
                    'tanggal_kejadian' => 'Tanggal kejadian',
                    'deskripsi_pengaduan' => 'Deskripsi kerusakan fasilitas'
                ])
            ]
        ];

        foreach ($kategoriSurat as $kategori) {
            // Check if kategori already exists before creating
            $existing = KategoriSurat::where('nama_kategori', $kategori['nama_kategori'])->first();

            if (!$existing) {
                KategoriSurat::create($kategori);
                $this->command->info("Created kategori surat: {$kategori['nama_kategori']}");
            } else {
                $this->command->info("Kategori surat already exists: {$kategori['nama_kategori']}");
            }
        }
    }
}
