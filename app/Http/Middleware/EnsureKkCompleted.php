<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Warga;

class EnsureKkCompleted
{
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::user();

        // Only check KK completion for 'warga' role
        if ($user && $user->role === 'warga') {
            $warga = Warga::where('user_id', $user->id)->first();

            // If no warga data, redirect to warga registration
            if (!$warga) {
                return redirect()->route('register.warga');
            }

            // If warga exists but no KK number, redirect to KK creation
            if (!$warga->no_kk) {
                return redirect()->route('kk.create');
            }

            // If warga has KK number, check if KK exists in database
            $kartuKeluarga = \App\Models\KartuKeluarga::where('no_kk', $warga->no_kk)
                ->where('status_kk', 'active')
                ->first();

            // If KK doesn't exist in database, redirect to KK creation with pre-filled number
            if (!$kartuKeluarga) {
                return redirect()->route('kk.create')->with('no_kk', $warga->no_kk);
            }
        }

        // Admin users always bypass KK completion check
        return $next($request);
    }
}
