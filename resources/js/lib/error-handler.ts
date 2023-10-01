import { router } from '@inertiajs/react';
import { toast } from 'sonner';

interface ErrorInfo {
    message: string;
    stack?: string;
    componentStack?: string;
    timestamp: number;
    url: string;
    userAgent: string;
    userId?: number;
}

interface InertiaErrorEvent {
    detail?: {
        errors?: unknown;
        status?: number;
    };
}

class GlobalErrorHandler {
    private isDevelopment = import.meta.env.DEV;
    private maxRetries = 3;
    private retryDelay = 1000;

    /**
     * Initialize global error handlers
     */
    init() {
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));

        // Handle JavaScript errors
        window.addEventListener('error', this.handleError.bind(this));

        // Handle Inertia errors
        router.on('error', this.handleInertiaError.bind(this));

        // Handle network errors
        this.setupNetworkErrorHandling();
    }

    /**
     * Handle unhandled promise rejections
     */
    private handleUnhandledRejection(event: PromiseRejectionEvent) {
        console.error('Unhandled promise rejection:', event.reason);

        const errorInfo: ErrorInfo = {
            message: event.reason?.message || 'Unhandled promise rejection',
            stack: event.reason?.stack,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
        };

        this.logError(errorInfo);

        if (!this.isDevelopment) {
            toast.error('Terjadi kesalahan tidak terduga. Tim kami telah diberitahu.');
            event.preventDefault(); // Prevent console error in production
        }
    }

    /**
     * Handle JavaScript errors
     */
    private handleError(event: ErrorEvent) {
        console.error('JavaScript error:', event.error);

        const errorInfo: ErrorInfo = {
            message: event.message,
            stack: event.error?.stack,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
        };

        this.logError(errorInfo);

        if (!this.isDevelopment) {
            toast.error('Terjadi kesalahan pada halaman. Silakan refresh dan coba lagi.');
        }
    }

    /**
     * Handle Inertia errors
     */
    private handleInertiaError(event: unknown) {
        console.error('Inertia error:', event);

        // Extract status from the event if possible
        const errorEvent = event as InertiaErrorEvent;
        const status = errorEvent?.detail?.status || 500;

        // Handle authentication errors
        if (status === 401) {
            toast.error('Sesi Anda telah berakhir. Silakan login kembali.');
            router.visit('/login');
            return;
        }

        // Handle permission errors
        if (status === 403) {
            toast.error('Anda tidak memiliki akses untuk melakukan tindakan ini.');
            return;
        }

        // Handle not found errors
        if (status === 404) {
            toast.error('Halaman yang Anda cari tidak ditemukan.');
            return;
        }

        // Handle server errors
        if (status >= 500) {
            toast.error('Terjadi kesalahan server. Silakan coba lagi nanti.');
            this.logServerError(errorEvent);
            return;
        }

        // Handle validation errors
        if (status === 422) {
            // These are handled by forms, don't show global toast
            return;
        }

        // Handle other errors
        toast.error('Terjadi kesalahan. Silakan coba lagi.');
    }

    /**
     * Setup network error handling for fetch requests
     */
    private setupNetworkErrorHandling() {
        const originalFetch = window.fetch;

        window.fetch = async (...args) => {
            let retries = 0;

            while (retries < this.maxRetries) {
                try {
                    const response = await originalFetch(...args);

                    // Handle specific HTTP errors
                    if (!response.ok) {
                        await this.handleFetchError(response, args[0]);
                    }

                    return response;
                } catch (error) {
                    retries++;

                    if (retries >= this.maxRetries) {
                        this.handleNetworkError(error as Error, args[0]);
                        throw error;
                    }

                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, this.retryDelay * retries));
                }
            }

            throw new Error('Max retries exceeded');
        };
    }

    /**
     * Handle fetch response errors
     */
    private async handleFetchError(response: Response, url: string | URL | Request) {
        const urlString = typeof url === 'string' ? url : url.toString();

        console.error(`Fetch error ${response.status} for ${urlString}`);

        if (response.status >= 500) {
            toast.error('Terjadi kesalahan server. Silakan coba lagi.');
        } else if (response.status === 429) {
            toast.error('Terlalu banyak permintaan. Silakan tunggu sebentar.');
        }
    }

    /**
     * Handle network errors
     */
    private handleNetworkError(error: Error, url: string | URL | Request) {
        const urlString = typeof url === 'string' ? url : url.toString();

        console.error(`Network error for ${urlString}:`, error);

        if (error.name === 'AbortError') {
            // Request was aborted, don't show error
            return;
        }

        if (!navigator.onLine) {
            toast.error('Tidak ada koneksi internet. Periksa koneksi Anda dan coba lagi.');
        } else {
            toast.error('Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.');
        }
    }

    /**
     * Log error to server (production only)
     */
    private async logError(errorInfo: ErrorInfo) {
        if (this.isDevelopment) {
            return;
        }

        try {
            await fetch('/api/errors', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify(errorInfo),
            });
        } catch (error) {
            console.error('Failed to log error:', error);
        }
    }

    /**
     * Log server error
     */
    private logServerError(errorEvent: InertiaErrorEvent) {
        const status = errorEvent?.detail?.status || 500;

        const errorInfo: ErrorInfo = {
            message: `Server error ${status}`,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
        };

        this.logError(errorInfo);
    }

    /**
     * Manually report an error
     */
    reportError(error: Error, context?: string) {
        const errorInfo: ErrorInfo = {
            message: context ? `${context}: ${error.message}` : error.message,
            stack: error.stack,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
        };

        this.logError(errorInfo);

        if (!this.isDevelopment) {
            toast.error('Terjadi kesalahan. Tim kami telah diberitahu.');
        }
    }
}

export const globalErrorHandler = new GlobalErrorHandler();
