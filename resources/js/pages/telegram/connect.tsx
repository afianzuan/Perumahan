import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle, CheckCircle, ExternalLink, Zap, ArrowRight } from 'lucide-react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import AuthLayout from '@/layouts/auth-wide-layout';
import { toast } from 'sonner';
import { getCsrfToken } from '@/lib/csrf';
import { useGlobalLoading } from '@/contexts/loading-context';

interface Props {
    user: {
        id: number;
        name: string;
        email: string;
        telegram_chat_id?: string;
        telegram_username?: string;
    };
    botUsername?: string;
    isConnected: boolean;
}

export default function TelegramConnect({ user, botUsername, isConnected }: Props) {
    const [chatId, setChatId] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [step, setStep] = useState<'quick' | 'manual' | 'verify'>('quick');
    const [pollingConnection, setPollingConnection] = useState(false);
    const { withLoading, isGlobalLoading } = useGlobalLoading();

    // Refs untuk cleanup intervals dan timeouts
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Helper function untuk handle error dengan reload
    const handleErrorWithReload = (error: unknown, customMessage?: string) => {
        console.error('Telegram error:', error);

        if (error instanceof Error) {
            toast.error(error.message);
        } else {
            toast.error(customMessage || 'Terjadi kesalahan. Silakan coba lagi.');
        }

        // Reload halaman setelah delay untuk memastikan UI state yang bersih
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    };

    // Cleanup function untuk stop polling
    const stopPolling = () => {
        if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
        }
        if (pollingTimeoutRef.current) {
            clearTimeout(pollingTimeoutRef.current);
            pollingTimeoutRef.current = null;
        }
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setPollingConnection(false);
    };

    // Cleanup saat component unmount atau step berubah
    useEffect(() => {
        return () => {
            stopPolling();
        };
    }, []);

    // Stop polling ketika step berubah
    useEffect(() => {
        if (step !== 'quick') {
            stopPolling();
        }
    }, [step]);

    // Poll for connection status after one-click
    const startPolling = () => {
        // Stop existing polling jika ada (prevent multiple polling)
        stopPolling();

        setPollingConnection(true);

        pollingIntervalRef.current = setInterval(() => {
            // Check if user is connected by reloading page data
            router.reload({
                only: ['isConnected', 'user'],
                onSuccess: (page) => {
                    try {
                        const pageProps = page.props as unknown as Props;
                        if (pageProps.isConnected) {
                            stopPolling();
                            toast.success('Berhasil terhubung ke Telegram!');
                            setTimeout(() => {
                                router.visit('/settings/profile');
                            }, 1500);
                        }
                    } catch (error) {
                        console.error('Error processing polling response:', error);
                        stopPolling();
                        handleErrorWithReload(error, 'Terjadi kesalahan saat memeriksa status koneksi.');
                    }
                },
                onError: (errors) => {
                    console.error('Polling reload error:', errors);
                    stopPolling();
                    toast.error('Gagal memeriksa status koneksi.');
                }
            });
        }, 3000);

        // Stop polling after 5 minutes dengan cleanup
        pollingTimeoutRef.current = setTimeout(() => {
            stopPolling();
            toast.info('Waktu tunggu koneksi habis. Silakan coba lagi jika belum terhubung.');
        }, 300000);
    };

    // Handle 1 click connection
    const handleOneClickConnect = async () => {
        if (!botUsername) {
            toast.error('Bot username tidak tersedia. Silakan coba lagi.');
            return;
        }

        // Prevent multiple clicks
        if (pollingConnection) {
            return;
        }

        try {
            const promise = (async () => {
                const csrfToken = getCsrfToken();

                // Create abort controller for this request
                abortControllerRef.current = new AbortController();

                const response = await fetch('/telegram/generate-token', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    signal: abortControllerRef.current.signal,
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`HTTP ${response.status}: ${errorText}`);
                }

                const data = await response.json();

                if (data.success === false) {
                    throw new Error(data.message || 'Gagal membuat token koneksi');
                }

                if (data.token) {
                    const telegramUrl = `https://t.me/${botUsername}?start=${data.token}`;

                    // Check if window.open is blocked
                    const newWindow = window.open(telegramUrl, '_blank');
                    if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
                        // Fallback: show manual instruction
                        toast.error('Pop-up diblokir. Silakan salin link berikut dan buka di browser baru: ' + telegramUrl, {
                            duration: 10000
                        });

                        // Copy to clipboard if possible
                        try {
                            await navigator.clipboard.writeText(telegramUrl);
                            toast.success('Link disalin ke clipboard!');
                        } catch {
                            // Clipboard API not available, ignore
                        }
                        return;
                    }

                    toast.success('Telegram terbuka! Klik "START" di bot untuk menghubungkan akun Anda.');

                    // Start polling for connection
                    startPolling();
                } else {
                    throw new Error('Token tidak diterima dari server');
                }
            })();

            await withLoading(promise, 'Membuat koneksi Telegram...');
            abortControllerRef.current = null;
        } catch (error) {
            console.error('One-click connect error:', error);

            // Don't show error if request was aborted
            if (error instanceof Error && error.name === 'AbortError') {
                return;
            }

            handleErrorWithReload(error, 'Terjadi kesalahan tidak terduga. Silakan coba lagi.');
        }
    };

    // Handle manual code generation
    const handleGenerateCode = async () => {
        const trimmedChatId = chatId.trim();
        if (!trimmedChatId) {
            toast.error('Silakan masukkan Chat ID');
            return;
        }

        // Validate chat ID format (should be numeric and reasonable length)
        if (!/^\d+$/.test(trimmedChatId) || trimmedChatId.length < 5 || trimmedChatId.length > 15) {
            toast.error('Chat ID harus berupa angka dengan panjang 5-15 digit');
            return;
        }

        try {
            const promise = (async () => {
                const csrfToken = getCsrfToken();

                const response = await fetch('/telegram/generate-code', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: JSON.stringify({ chat_id: trimmedChatId }),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`HTTP ${response.status}: ${errorText}`);
                }

                const data = await response.json();

                if (data.success) {
                    setStep('verify');
                    toast.success('Kode verifikasi telah dikirim ke Telegram Anda');
                } else {
                    throw new Error(data.message || 'Gagal mengirim kode verifikasi');
                }
            })();

            await withLoading(promise, 'Mengirim kode verifikasi...');
        } catch (error) {
            handleErrorWithReload(error, 'Terjadi kesalahan. Silakan coba lagi.');
        }
    };

    // Handle verification
    const handleVerifyCode = async () => {
        const trimmedCode = verificationCode.trim();
        if (!trimmedCode) {
            toast.error('Silakan masukkan kode verifikasi');
            return;
        }

        // Validate code format (should be 6 digits)
        if (!/^\d{6}$/.test(trimmedCode)) {
            toast.error('Kode verifikasi harus 6 digit angka');
            return;
        }

        try {
            const promise = (async () => {
                const csrfToken = getCsrfToken();

                const response = await fetch('/telegram/verify', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: JSON.stringify({ code: trimmedCode }),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`HTTP ${response.status}: ${errorText}`);
                }

                const data = await response.json();

                if (data.success) {
                    toast.success('Berhasil terhubung ke Telegram!');
                    setTimeout(() => {
                        router.visit('/settings/profile');
                    }, 1500);
                } else {
                    throw new Error(data.message || 'Gagal memverifikasi kode');
                }
            })();

            await withLoading(promise, 'Memverifikasi kode...');
        } catch (error) {
            handleErrorWithReload(error, 'Terjadi kesalahan. Silakan coba lagi.');
        }
    };

    const handleSkip = async () => {
        try {
            // Stop any ongoing polling
            stopPolling();

            const csrfToken = getCsrfToken();

            const response = await fetch('/telegram/skip', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                },
            });

            if (response.ok) {
                toast.success('Koneksi Telegram dilewati');
            }

            router.visit('/dashboard');
        } catch (error) {
            console.error('Skip telegram error:', error);
            // Still redirect even if skip fails
            router.visit('/dashboard');
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Apakah Anda yakin ingin memutus koneksi Telegram?')) {
            return;
        }

        try {
            const promise = (async () => {
                const csrfToken = getCsrfToken();

                const response = await fetch('/telegram/disconnect', {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': csrfToken,
                    },
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`HTTP ${response.status}: ${errorText}`);
                }

                const data = await response.json();

                if (data.success) {
                    toast.success('Koneksi Telegram berhasil diputus');
                    router.reload();
                } else {
                    throw new Error(data.message || 'Gagal memutus koneksi');
                }
            })();

            await withLoading(promise, 'Memutus koneksi...');
        } catch (error) {
            handleErrorWithReload(error, 'Terjadi kesalahan. Silakan coba lagi.');
        }
    };

    if (isConnected) {
        return (
            <AuthLayout title="Koneksi Telegram" description="Akun Anda sudah terhubung ke Telegram">
                <Head title="Koneksi Telegram" />
                <div className="py-12">
                    <div className="max-w-lg mx-auto">
                        <Card>
                            <CardHeader className="text-center">
                                <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                </div>
                                <CardTitle>Telegram Terhubung</CardTitle>
                                <CardDescription>
                                    Akun Anda sudah terhubung ke Telegram
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center space-y-2">
                                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                                        <CheckCircle className="mr-1 h-3 w-3" />
                                        Aktif
                                    </Badge>
                                    {user.telegram_username && (
                                        <p className="text-sm text-muted-foreground">
                                            @{user.telegram_username}
                                        </p>
                                    )}
                                </div>

                                <Separator />

                                <div className="flex gap-2">
                                    <Button
                                        variant="destructive"
                                        onClick={handleDisconnect}
                                        disabled={isGlobalLoading}
                                        className="flex-1"
                                    >
                                        {isGlobalLoading ? 'Memutuskan...' : 'Putuskan Koneksi'}
                                    </Button>
                                    <Button variant="outline" asChild className="flex-1">
                                        <a href="/settings/profile">Kembali</a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Koneksi Telegram" description="Hubungkan akun Telegram untuk notifikasi">
            <Head title="Koneksi Telegram" />
            <div className="py-12">
                <div className="max-w-lg mx-auto space-y-6">

                    {/* Quick Connect */}
                    {step === 'quick' && (
                        <Card>
                            <CardHeader className="text-center">
                                <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                    <MessageCircle className="h-6 w-6 text-blue-600" />
                                </div>
                                <CardTitle>Hubungkan Telegram</CardTitle>
                                <CardDescription>
                                    Dapatkan notifikasi langsung di Telegram Anda
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* One Click Button */}
                                <div className="space-y-3">
                                    <Button
                                        onClick={handleOneClickConnect}
                                        disabled={isGlobalLoading || pollingConnection || !botUsername}
                                        className="w-full"
                                        size="lg"
                                    >
                                        {isGlobalLoading ? (
                                            <>
                                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                Memproses...
                                            </>
                                        ) : pollingConnection ? (
                                            <>
                                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                Menunggu koneksi...
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="mr-2 h-4 w-4" />
                                                Hubungkan Sekarang
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </>
                                        )}
                                    </Button>

                                    <p className="text-xs text-center text-muted-foreground">
                                        {pollingConnection
                                            ? 'Klik START di bot Telegram yang terbuka untuk melanjutkan'
                                            : 'Akan membuka chat bot di Telegram'
                                        }
                                    </p>
                                </div>

                                <div className="flex items-center">
                                    <div className="flex-1 border-t"></div>
                                    <span className="px-3 text-xs text-muted-foreground">atau</span>
                                    <div className="flex-1 border-t"></div>
                                </div>

                                {/* Manual & Skip Options */}
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setStep('manual')}
                                        className="flex-1"
                                        disabled={isGlobalLoading || pollingConnection}
                                    >
                                        Cara Manual
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={handleSkip}
                                        className="flex-1"
                                        disabled={isGlobalLoading || pollingConnection}
                                    >
                                        Lewati
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Manual Input */}
                    {step === 'manual' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Koneksi Manual</CardTitle>
                                <CardDescription>
                                    Masukkan Chat ID dari bot Telegram
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="p-3 bg-blue-50 rounded-lg text-sm">
                                        <p className="font-medium mb-2">Cara mendapatkan Chat ID:</p>
                                        <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                                            <li>Buka chat dengan bot
                                                {botUsername && (
                                                    <a
                                                        href={`https://t.me/${botUsername}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:underline ml-1"
                                                    >
                                                        @{botUsername}
                                                        <ExternalLink className="inline h-3 w-3 ml-1" />
                                                    </a>
                                                )}
                                            </li>
                                            <li>Kirim pesan "/start"</li>
                                            <li>Salin Chat ID yang diberikan</li>
                                        </ol>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="chat-id">Chat ID</Label>
                                        <Input
                                            id="chat-id"
                                            value={chatId}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '');
                                                if (value.length <= 15) { // Reasonable limit for Telegram chat IDs
                                                    setChatId(value);
                                                }
                                            }}
                                            placeholder="Contoh: 123456789"
                                            disabled={isGlobalLoading}
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            autoComplete="off"
                                        />
                                        {chatId && !/^\d+$/.test(chatId.trim()) && (
                                            <p className="text-xs text-red-600">
                                                Chat ID harus berupa angka
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        onClick={handleGenerateCode}
                                        disabled={isGlobalLoading || !chatId.trim() || !/^\d+$/.test(chatId.trim())}
                                        className="flex-1"
                                    >
                                        {isGlobalLoading ? 'Mengirim...' : 'Kirim Kode'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setStep('quick')}
                                        disabled={isGlobalLoading}
                                    >
                                        Kembali
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Verification */}
                    {step === 'verify' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Verifikasi Kode</CardTitle>
                                <CardDescription>
                                    Masukkan kode yang dikirim ke Telegram Anda
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="verification-code">Kode Verifikasi</Label>
                                    <Input
                                        id="verification-code"
                                        value={verificationCode}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                            setVerificationCode(value);
                                        }}
                                        placeholder="Masukkan kode 6 digit"
                                        disabled={isGlobalLoading}
                                        maxLength={6}
                                        className="text-center text-lg tracking-widest"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        autoComplete="one-time-code"
                                    />
                                    {verificationCode && verificationCode.length > 0 && verificationCode.length < 6 && (
                                        <p className="text-xs text-amber-600">
                                            Kode harus 6 digit ({verificationCode.length}/6)
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        onClick={handleVerifyCode}
                                        disabled={isGlobalLoading || !verificationCode.trim() || verificationCode.length !== 6}
                                        className="flex-1"
                                    >
                                        {isGlobalLoading ? 'Memverifikasi...' : 'Verifikasi'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setStep('manual')}
                                        disabled={isGlobalLoading}
                                    >
                                        Kembali
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AuthLayout>
    );
}
