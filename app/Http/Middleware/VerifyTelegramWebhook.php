<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class VerifyTelegramWebhook
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Verify webhook authenticity using secret token
        $secretToken = config('services.telegram.webhook_secret');

        if ($secretToken) {
            $headerToken = $request->header('X-Telegram-Bot-Api-Secret-Token');

            if (!$headerToken || !hash_equals($secretToken, $headerToken)) {
                Log::warning('Unauthorized telegram webhook attempt', [
                    'ip' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'provided_token' => $headerToken
                ]);

                return response()->json(['error' => 'Unauthorized'], 401);
            }
        }

        return $next($request);
    }
}
