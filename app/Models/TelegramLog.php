<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TelegramLog extends Model
{
    use HasFactory;

    protected $table = 'telegram_log';

    protected $fillable = [
        'user_id',
        'chat_id',
        'message_type',
        'message_content',
        'telegram_message_id',
        'status',
        'error_message',
        'pengumuman_id'
    ];

    protected $casts = [
        'status' => 'string',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pengumuman(): BelongsTo
    {
        return $this->belongsTo(Pengumuman::class);
    }
}
