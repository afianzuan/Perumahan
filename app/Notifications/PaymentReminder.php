<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class PaymentReminder extends Notification
{
    use Queueable;

    protected $cycle;
    protected $duePayments;

    /**
     * Create a new notification instance.
     */
    public function __construct($cycle, $duePayments)
    {
        $this->cycle = $cycle;
        $this->duePayments = $duePayments;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail($notifiable)
    {
        $mail = (new MailMessage)
            ->subject('Pengingat Pembayaran Iuran ' . $this->cycle->periode_label)
            ->greeting('Halo ' . $notifiable->name)
            ->line('Anda memiliki tagihan iuran berikut yang harus dibayar:');

        foreach ($this->duePayments as $item) {
            $mail->line("- {$item['jenis']} : Rp " . number_format($item['nominal'], 0, ',', '.') . ' untuk periode ' . $item['periode']);
        }

        $mail->action('Bayar Sekarang', url('/warga/pembayaran'))
            ->line('Terima kasih telah menjaga lingkungan tetap tertib!');

        return $mail;
    }

    /**
     * Store in database channel.
     */
    public function toDatabase($notifiable)
    {
        return [
            'cycle_id' => $this->cycle->id,
            'due'      => $this->duePayments,
        ];
    }
}
