<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureRegistrationStep
{
    public function handle(Request $request, Closure $next, string $step): Response
    {
        $user = Auth::user();

        if (!$user) {
            return redirect()->route('login');
        }

        if ($user->role !== 'warga') {
            return redirect()->route('dashboard');
        }

        // Check if user has completed previous steps
        switch ($step) {
            case 'warga':
                // User must be authenticated but not have warga data
                // If user already has warga data, check if registration is complete
                if ($user->warga) {
                    // If warga exists but no KK, redirect to KK creation
                    if (!$user->warga->no_kk) {
                        return redirect()->route('kk.create');
                    }
                    // If warga has KK number, check if KK exists in database
                    $kartuKeluarga = \App\Models\KartuKeluarga::where('no_kk', $user->warga->no_kk)
                        ->where('status_kk', 'active')
                        ->first();

                    if ($kartuKeluarga) {
                        // Both warga and KK exist, redirect to dashboard
                        return redirect()->route('dashboard');
                    } else {
                        // Warga has KK number but KK doesn't exist in database, redirect to KK creation
                        return redirect()->route('kk.create')->with('no_kk', $user->warga->no_kk);
                    }
                }
                // If no warga data, allow access to register warga form
                break;

            case 'kk':
                // User must have warga data
                if (!$user->warga) {
                    return redirect()->route('register.warga');
                }

                // If warga has KK number, check if KK exists in database
                if ($user->warga->no_kk) {
                    $kartuKeluarga = \App\Models\KartuKeluarga::where('no_kk', $user->warga->no_kk)
                        ->where('status_kk', 'active')
                        ->first();

                    if ($kartuKeluarga) {
                        // KK exists, registration complete
                        return redirect()->route('dashboard');
                    }
                    // If KK doesn't exist, allow access to KK creation form
                } else {
                    // If no KK number, allow access to KK creation form
                }
                break;
        }

        return $next($request);
    }
}
