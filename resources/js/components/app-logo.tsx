import { usePage } from '@inertiajs/react';
import AppLogoIcon from './app-logo-icon';
import { AppConfigs } from '@/types/global';

export default function AppLogo() {
    const { appConfigs } = usePage<{ appConfigs: AppConfigs }>().props;

    const appName = appConfigs?.app_settings?.name || appConfigs?.app_name || 'Sistem Perumahan';
    const appSubtitle = appConfigs?.app_settings?.subtitle || appConfigs?.app_subtitle || 'Sistem Manajemen';

    // Get logo URL from prepared URLs
    const logoUrl = appConfigs?.logo_url;

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                {logoUrl && logoUrl !== '/favicon.svg' && logoUrl !== '/logo.svg' ? (
                    <img
                        src={logoUrl}
                        alt={appName}
                        className="size-5 object-contain"
                        onError={(e) => {
                            // Fallback to default icon if custom logo fails to load
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const nextSibling = target.nextElementSibling as HTMLElement;
                            if (nextSibling) {
                                nextSibling.classList.remove('hidden');
                            }
                        }}
                    />
                ) : null}
                <AppLogoIcon className={`size-5 fill-current text-white dark:text-black ${logoUrl && logoUrl !== '/favicon.svg' && logoUrl !== '/logo.svg' ? 'hidden' : ''}`} />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">{appName}</span>
                <span className="truncate text-xs text-sidebar-muted-foreground">
                    {appSubtitle}
                </span>
            </div>
        </>
    );
}
