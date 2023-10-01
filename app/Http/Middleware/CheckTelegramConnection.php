<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckTelegramConnection
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        
        // Skip if user is not authenticated
        if (!$user) {
            return $next($request);
        }
        
        // Skip if already on telegram connection page
        if ($request->routeIs('telegram.*')) {
            return $next($request);
        }
        
        // Skip if user has already skipped telegram connection
        if (session('telegram_connection_skipped')) {
            return $next($request);
        }
        
        // Skip if user is already connected to telegram
        if (!empty($user->telegram_chat_id)) {
            return $next($request);
        }
        
        // Skip for API routes and AJAX requests
        if ($request->expectsJson() || $request->is('api/*')) {
            return $next($request);
        }
        
        // Redirect to telegram connection page
        return redirect()->route('telegram.connect');
    }
}