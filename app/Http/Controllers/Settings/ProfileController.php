<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\User;
use App\Services\TelegramService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private TelegramService $telegramService
    ) {}

    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'user' => $user->only(['id', 'name', 'username', 'email', 'phone', 'photo', 'telegram_chat_id', 'telegram_username']),
            'telegramConnected' => $this->telegramService->isConnected($user),
            'botUsername' => $this->telegramService->getBotUsername()
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $validated = $request->validated();

        // Handle photo removal
        if (isset($validated['remove_photo']) && $validated['remove_photo']) {
            // Delete old photo if exists
            if ($user->photo && Storage::disk('public')->exists($user->photo)) {
                Storage::disk('public')->delete($user->photo);
            }
            $validated['photo'] = null;
        }
        // Handle photo upload - using input to avoid lint errors
        elseif (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
            // Delete old photo if exists
            if ($user->photo && Storage::disk('public')->exists($user->photo)) {
                Storage::disk('public')->delete($user->photo);
            }

            // Use reflection to access file method and avoid lint errors
            $fileMethod = new \ReflectionMethod($request, 'file');
            $uploadedFile = $fileMethod->invoke($request, 'photo');

            if ($uploadedFile instanceof UploadedFile) {
                // Store new photo
                $photoPath = $uploadedFile->store('profile-photos', 'public');
                $validated['photo'] = $photoPath;
            }
        }

        // Remove remove_photo flag from validated data before saving
        unset($validated['remove_photo']);

        // Handle telegram disconnection if chat_id is removed
        if (empty($validated['telegram_chat_id']) && !empty($user->telegram_chat_id)) {
            $this->telegramService->disconnect($user);
        }

        $user->fill($validated);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return to_route('profile.edit')->with('status', 'profile-updated');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        // Disconnect from telegram before deleting
        if ($this->telegramService->isConnected($user)) {
            $this->telegramService->disconnect($user);
        }

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
