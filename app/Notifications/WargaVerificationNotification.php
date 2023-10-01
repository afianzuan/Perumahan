<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Warga;
use App\Models\User;

class WargaVerificationNotification extends Notification
{
    use Queueable;

    private string $status;
    private string $reason;
    private string $adminName;

    public function __construct(string $status, string $reason = '', string $adminName = '')
    {
        $this->status = $status;
        $this->reason = $reason;
        $this->adminName = $adminName;
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $messages = [
            'verified' => [
                'title' => 'Verifikasi Berhasil',
                'message' => "Selamat! Akun Anda telah diverifikasi dan diaktifkan oleh admin. Anda sekarang dapat mengakses semua fitur sistem.",
                'icon' => 'check-circle',
                'color' => 'green'
            ],
            'rejected' => [
                'title' => 'Verifikasi Ditolak',
                'message' => "Maaf, verifikasi akun Anda ditolak oleh admin." . ($this->reason ? " Alasan: {$this->reason}" : "") . " Silakan hubungi admin untuk informasi lebih lanjut.",
                'icon' => 'x-circle',
                'color' => 'red'
            ],
            'unverified' => [
                'title' => 'Verifikasi Dibatalkan',
                'message' => "Verifikasi akun Anda telah dibatalkan oleh admin. Status akun dikembalikan ke menunggu verifikasi.",
                'icon' => 'clock',
                'color' => 'orange'
            ],
            'pending' => [
                'title' => 'Status Dikembalikan ke Pending',
                'message' => "Status akun Anda telah dikembalikan ke menunggu verifikasi oleh admin. Mohon tunggu proses verifikasi selanjutnya.",
                'icon' => 'clock',
                'color' => 'yellow'
            ]
        ];

        $content = $messages[$this->status] ?? [
            'title' => 'Perubahan Status Akun',
            'message' => "Status akun Anda telah diubah oleh admin.",
            'icon' => 'info',
            'color' => 'blue'
        ];

        return [
            'type' => 'warga_verification',
            'subtype' => $this->status,
            'title' => $content['title'],
            'message' => $content['message'],
            'icon' => $content['icon'],
            'color' => $content['color'],
            'admin_name' => $this->adminName,
            'reason' => $this->reason,
            'created_at' => now()->toISOString(),
            'is_read' => false,
            'action_url' => route('dashboard'),
            'action_text' => 'Lihat Dashboard'
        ];
    }

    public function toArray($notifiable): array
    {
        return $this->toDatabase($notifiable);
    }
}
