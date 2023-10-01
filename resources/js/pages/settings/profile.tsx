import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect } from 'react';
import { toast } from 'sonner';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { formatPhone } from '@/lib/utils';
import { getCsrfToken } from '@/lib/csrf';
import { useGlobalLoading } from '@/contexts/loading-context';
import { MessageCircle, CheckCircle, LoaderCircle, ExternalLink, Upload, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

type ProfileForm = {
    name: string;
    username?: string;
    email: string;
    phone: string;
    photo: File | null;
    remove_photo?: boolean;
};

interface ProfileProps {
    mustVerifyEmail: boolean;
    status?: string;
    telegramConnected?: boolean;
    botUsername?: string;
}

export default function Profile({ mustVerifyEmail, status, telegramConnected = false, botUsername }: ProfileProps) {
    const { auth } = usePage<SharedData>().props;
    const { withLoading, isGlobalLoading } = useGlobalLoading();

    const { data, setData, post, errors, processing, recentlySuccessful } = useForm<ProfileForm>({
        name: auth.user.name,
        username: auth.user.username || '',
        email: auth.user.email,
        phone: typeof auth.user.phone === 'string' ? auth.user.phone : '',
        photo: null,
        remove_photo: false,
    });

    // Cleanup URL object when component unmounts or file changes
    useEffect(() => {
        return () => {
            if (data.photo) {
                URL.revokeObjectURL(URL.createObjectURL(data.photo));
            }
        };
    }, [data.photo]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('profile.update'), {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const handleTelegramDisconnect = async () => {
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
                    toast.success(data.message);
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } else {
                    throw new Error(data.message || 'Gagal memutus koneksi');
                }
            })();

            await withLoading(promise, 'Memutus koneksi Telegram...');
        } catch (error) {
            console.error('Telegram disconnect error:', error);

            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error('Terjadi kesalahan. Silakan coba lagi.');
            }

            // Reload halaman setelah delay untuk memastikan UI state yang bersih
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    {/* Profile Information */}
                    <div>
                        <HeadingSmall title="Profile information" description="Update your name, email address, and phone number" />

                        <form onSubmit={submit} className="mt-6 space-y-6">
                            {/* Photo Profile - Paling Awal */}
                            <div className="grid gap-2">
                                <Label htmlFor="photo">Photo Profile</Label>
                                <div className="space-y-4">
                                    {/* Current/Preview Avatar */}
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <img
                                                src={
                                                    data.remove_photo
                                                        ? `https://ui-avatars.com/api/?name=${encodeURIComponent(auth.user.name)}&color=7C3AED&background=EBF4FF`
                                                        : data.photo
                                                            ? URL.createObjectURL(data.photo)
                                                            : auth.user.photo
                                                                ? `/storage/${auth.user.photo}`
                                                                : `https://ui-avatars.com/api/?name=${encodeURIComponent(auth.user.name)}&color=7C3AED&background=EBF4FF`
                                                }
                                                alt="Profile photo"
                                                className="h-20 w-20 rounded-full object-cover border-2 border-gray-200 shadow-sm"
                                            />
                                            {data.photo && (
                                                <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-1">
                                                    <CheckCircle className="h-3 w-3" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-sm font-medium">Profile Picture</p>
                                            <p className="text-xs text-muted-foreground">
                                                {data.remove_photo
                                                    ? 'Photo will be removed'
                                                    : data.photo
                                                        ? 'New photo selected'
                                                        : 'Current photo'
                                                }
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Input
                                                id="photo"
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0] || null;
                                                    setData('photo', file);
                                                    if (file) {
                                                        setData('remove_photo', false);
                                                    }
                                                }}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="w-full"
                                                onClick={() => document.getElementById('photo')?.click()}
                                            >
                                                <Upload className="mr-2 h-4 w-4" />
                                                {data.photo ? 'Change Photo' : 'Upload Photo'}
                                            </Button>
                                        </div>

                                        {(auth.user.photo || data.photo) && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => {
                                                    setData('photo', null);
                                                    setData('remove_photo', true);
                                                    // Reset file input
                                                    const fileInput = document.getElementById('photo') as HTMLInputElement;
                                                    if (fileInput) fileInput.value = '';
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>

                                    <InputError className="mt-2" message={errors.photo} />
                                    <p className="text-xs text-muted-foreground">
                                        Format: JPEG, PNG, JPG, GIF. Maksimal 2MB.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />
                                <InputError className="mt-2" message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="username">Username (optional)</Label>
                                <Input
                                    id="username"
                                    className="mt-1 block w-full"
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    autoComplete="username"
                                    placeholder="username"
                                />
                                <InputError className="mt-2" message={errors.username} />
                                <p className="text-sm text-muted-foreground">Username dapat digunakan untuk login.</p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />
                                <InputError className="mt-2" message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone number (optional)</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    className="mt-1 block w-full"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', formatPhone(e.target.value))}
                                    autoComplete="tel"
                                    placeholder="08xxxxxxxxxx"
                                />
                                <InputError className="mt-2" message={errors.phone} />
                            </div>

                            {mustVerifyEmail && auth.user.email_verified_at === null && (
                                <div>
                                    <p className="-mt-4 text-sm text-muted-foreground">
                                        Your email address is unverified.{' '}
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                        >
                                            Click here to resend the verification email.
                                        </Link>
                                    </p>

                                    {status === 'verification-link-sent' && (
                                        <div className="mt-2 text-sm font-medium text-green-600">
                                            A new verification link has been sent to your email address.
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <Button disabled={processing}>
                                    {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                    Save
                                </Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <p className="text-sm text-neutral-600">Saved</p>
                                </Transition>
                            </div>
                        </form>
                    </div>

                    <Separator />

                    {/* Telegram Connection */}
                    <div>
                        <HeadingSmall
                            title="Telegram Notifications"
                            description="Connect your Telegram account to receive notifications"
                        />

                        <Card className="mt-6">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageCircle className="h-5 w-5" />
                                    Telegram Connection
                                </CardTitle>
                                <CardDescription>
                                    {telegramConnected
                                        ? 'Your account is connected to Telegram. You will receive notifications via Telegram.'
                                        : 'Connect your Telegram account to receive important notifications and updates.'
                                    }
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {telegramConnected ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                                <CheckCircle className="mr-1 h-3 w-3" />
                                                Connected
                                            </Badge>
                                            {auth.user.telegram_username && (
                                                <span className="text-sm text-muted-foreground">
                                                    @{auth.user.telegram_username}
                                                </span>
                                            )}
                                        </div>
                                        <Button
                                            variant="destructive"
                                            onClick={handleTelegramDisconnect}
                                            disabled={isGlobalLoading}
                                        >
                                            {isGlobalLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                            Disconnect Telegram
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="rounded-lg border p-4 space-y-3">
                                            <h4 className="font-medium">How to connect:</h4>
                                            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                                <li>
                                                    Start a chat with our bot:
                                                    {botUsername && (
                                                        <a
                                                            href={`https://t.me/${botUsername}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="ml-1 inline-flex items-center text-blue-600 hover:text-blue-800"
                                                        >
                                                            @{botUsername}
                                                            <ExternalLink className="ml-1 h-3 w-3" />
                                                        </a>
                                                    )}
                                                </li>
                                                <li>Send any message to the bot to get your Chat ID</li>
                                                <li>Click the "Connect Telegram" button below</li>
                                                <li>Enter your Chat ID and verify the connection</li>
                                            </ol>
                                        </div>
                                        <Button onClick={() => {
                                            window.location.href = route('telegram.connect');
                                        }}>
                                            <MessageCircle className="mr-2 h-4 w-4" />
                                            Connect Telegram
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Separator />

                    <DeleteUser />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
