<?php

namespace App\Observers;

use App\Models\User;
use Illuminate\Support\Str;
use App\Services\TelegramNotificationService;

class UserObserver
{
    public function __construct(
        private TelegramNotificationService $notificationService
    ) {}

    /**
     * Handle the User "creating" event.
     */
    public function creating(User $user): void
    {
        // Automatically set the username if not provided
        if (empty($user->username)) {
            // Generate the base username from the name
            $usernameBase = Str::snake(strtolower($user->name));

            $user->username = $usernameBase;
            $count = 3;

            while (User::where('username', $user->username)->exists()) {
                $user->username = $usernameBase . '_' . Str::random($count);
                $count++;
            }
        }
    }

    /**
     * Handle the User "updated" event.
     */
    public function updated(User $user): void
    {
        // Check if user just connected to Telegram
        if (
            $user->wasChanged('telegram_chat_id') &&
            !empty($user->telegram_chat_id) &&
            empty($user->getOriginal('telegram_chat_id'))
        ) {

            // Send welcome message
            $this->notificationService->sendWelcomeMessage($user);
        }
    }
}
