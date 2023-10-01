import { SVGAttributes } from 'react';
import { usePage } from '@inertiajs/react';
import { AppConfigs } from '@/types/global';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    const { appConfigs } = usePage<{ appConfigs: AppConfigs }>().props;

    // Use main logo URL from app settings
    const logoUrl = appConfigs?.logo_url;
    const appName = appConfigs?.app_settings?.name || 'Sistem Perumahan';

    // Always render as image element with main logo
    return (
        <img
            src={logoUrl || '/logo.svg'}
            alt={`${appName} Icon`}
            className={`${props.className || ''} object-contain`}
            style={props.style}
            width={props.width}
            height={props.height}
            onError={(e) => {
                // If custom logo fails, show default logo
                const target = e.target as HTMLImageElement;
                if (target.src !== '/logo.svg') {
                    target.src = '/logo.svg';
                }
            }}
        />
    );
}
