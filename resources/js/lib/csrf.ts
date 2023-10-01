/**
 * Get CSRF token from meta tag with error handling
 * @throws Error if CSRF token is not found
 */
export function getCsrfToken(): string {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!token) {
        throw new Error('CSRF token tidak ditemukan. Silakan refresh halaman.');
    }
    return token;
}

/**
 * Get CSRF token with fallback value
 * @param fallback - fallback value if token not found
 */
export function getCsrfTokenWithFallback(fallback: string = ''): string {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    return token || fallback;
}

/**
 * Check if CSRF token exists
 */
export function hasCsrfToken(): boolean {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    return !!token;
}
