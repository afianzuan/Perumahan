import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';
import { Toaster } from './components/ui/sonner';
import { LoadingProvider } from './contexts/loading-context';
import { GlobalLoadingBar } from './components/global-loading';
import { globalErrorHandler } from './lib/error-handler';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Initialize global error handler
globalErrorHandler.init();

createInertiaApp({
    title: (title) => title ? `${title} - ${appName}` : appName,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <LoadingProvider>
                <App {...props} />
                <GlobalLoadingBar />
                <Toaster
                    position="top-center"
                    expand={false}
                    duration={4000}
                />
            </LoadingProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
