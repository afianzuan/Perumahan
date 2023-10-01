<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckWargaStatus
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip check for guests
        if (!Auth::check()) {
            return $next($request);
        }

        $user = Auth::user();

        // Skip check for admin users
        if ($user->role === 'admin') {
            return $next($request);
        }

        // Check if user is warga and has warga data
        if ($user->role === 'warga' && $user->warga) {
            $warga = $user->warga;

            // If warga status is pending, redirect to waiting page
            if ($warga->isPending()) {
                // Allow access to waiting page, logout, and API endpoints
                $allowedRoutes = [
                    'warga.waiting',
                    'logout',
                    'profile.update',
                    'profile.destroy',
                ];

                $routeName = $request->route()?->getName();

                // Allow access to certain pages even when pending
                if (
                    !in_array($routeName, $allowedRoutes) &&
                    !str_starts_with($request->path(), 'api/')
                ) {
                    return redirect()->route('warga.waiting');
                }
            }

            // If warga status is not active (excluding pending), limit access
            if (!$warga->canAccessSystem() && !$warga->isPending()) {
                // For inactive users, allow access to limited pages
                $allowedRoutes = [
                    'warga.inactive',
                    'logout',
                ];

                $routeName = $request->route()?->getName();

                if (!in_array($routeName, $allowedRoutes)) {
                    return redirect()->route('warga.inactive');
                }
            }
        }

        return $next($request);
    }
}
