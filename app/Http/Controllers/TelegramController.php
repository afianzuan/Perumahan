<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Services\TelegramService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\RedirectResponse;

class TelegramController extends Controller
{
    public function __construct(
        private TelegramService $telegramService
    ) {}

    /**
     * Show telegram connection page
     */
    public function connect(): Response
    {
        $user = Auth::user();
        $isConnected = $this->telegramService->isConnected($user);
        $botUsername = $this->telegramService->getBotUsername();

        return Inertia::render('telegram/connect', [
            'user' => $user,
            'isConnected' => $isConnected,
            'botUsername' => $botUsername
        ]);
    }

    /**
     * Generate verification code
     */
    public function generateCode(Request $request): JsonResponse
    {
        $request->validate([
            'chat_id' => 'required|string'
        ]);

        $chatId = $request->chat_id;

        // Store chat_id in session temporarily
        session(['telegram_chat_id_temp' => $chatId]);

        $result = $this->telegramService->generateVerificationCode($chatId);

        return response()->json($result);
    }

    /**
     * Verify code and connect
     */
    public function verify(Request $request): JsonResponse
    {
        $request->validate([
            'code' => 'required|string|size:6'
        ]);

        $user = Auth::user();
        $result = $this->telegramService->verifyAndConnect($user, $request->code);

        return response()->json($result);
    }

    /**
     * Skip telegram connection
     */
    public function skip(): JsonResponse
    {
        session(['telegram_connection_skipped' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Koneksi Telegram dilewati.'
        ]);
    }

    /**
     * Disconnect from telegram
     */
    public function disconnect(): JsonResponse
    {
        $user = Auth::user();
        $result = $this->telegramService->disconnect($user);

        return response()->json($result);
    }

    /**
     * Endpoint untuk menerima callback dari bot Telegram (1 klik koneksi)
     * Bot akan mengirim chat_id, username, dan token unik (misal: kode user)
     */
    public function connectByBot(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required|string', // token unik user (misal: user_id terenkripsi)
            'chat_id' => 'required|string',
            'username' => 'nullable|string',
        ]);

        // Temukan user berdasarkan token (misal: user_id terenkripsi)
        $user = User::where('telegram_token', $request->token)->first();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'User tidak ditemukan.']);
        }

        $user->update([
            'telegram_chat_id' => $request->chat_id,
            'telegram_username' => $request->username,
        ]);

        // Hapus token agar tidak bisa dipakai ulang
        $user->update(['telegram_token' => null]);

        return response()->json(['success' => true, 'message' => 'Telegram berhasil terhubung!']);
    }

    // Generate token unik untuk 1 klik koneksi telegram
    public function generateTelegramToken(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User tidak ditemukan.'
                ], 401);
            }

            // Check if user is already connected
            if (!empty($user->telegram_chat_id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Akun sudah terhubung ke Telegram.'
                ], 400);
            }

            $result = $this->telegramService->generateConnectionToken($user);

            if ($result['success']) {
                return response()->json([
                    'success' => true,
                    'token' => $result['token']
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal membuat token.'
            ], 500);
        } catch (\Exception $e) {
            Log::error('Generate telegram token failed', [
                'user_id' => Auth::id(),
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem.'
            ], 500);
        }
    }
}
