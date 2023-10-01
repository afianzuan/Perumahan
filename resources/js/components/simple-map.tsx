import React from 'react';
import { MapPin } from 'lucide-react';

interface SimpleMapProps {
    location: string;
    className?: string;
    height?: string;
}

// Simple Map Component without Google API
export function SimpleMap({ location, className = '', height = 'h-48' }: SimpleMapProps) {
    // Default coordinates for Villa Windaro Permai area (approximate)
    const defaultCoords = {
        lat: -6.9135,
        lng: 107.5799,
        zoom: 15
    };

    // Create OpenStreetMap embed URL
    const getMapUrl = () => {
        const buffer = 0.006; // Small buffer around the point
        const bbox = [
            defaultCoords.lng - buffer, // west
            defaultCoords.lat - buffer, // south
            defaultCoords.lng + buffer, // east
            defaultCoords.lat + buffer  // north
        ].join('%2C');

        return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${defaultCoords.lat}%2C${defaultCoords.lng}`;
    };

    return (
        <div className={`w-full ${height} bg-gray-100 rounded-lg overflow-hidden border ${className}`}>
            {/* Embedded OpenStreetMap */}
            <iframe
                src={getMapUrl()}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                title={`Peta lokasi ${location}`}
                loading="lazy"
                allowFullScreen
            />
        </div>
    );
}

// Alternative component for static map display
export function StaticMap({ location, className = '', height = 'h-48' }: SimpleMapProps) {
    const defaultCoords = {
        lat: -6.9135,
        lng: 107.5799,
        zoom: 15
    };

    const staticMapUrl = `https://staticmap.openstreetmap.de/staticmap.php?center=${defaultCoords.lat},${defaultCoords.lng}&zoom=${defaultCoords.zoom}&size=400x300&maptype=mapnik&markers=${defaultCoords.lat},${defaultCoords.lng},red-pushpin`;

    return (
        <div className={`w-full ${height} bg-gray-100 rounded-lg overflow-hidden border ${className}`}>
            <img
                src={staticMapUrl}
                alt={`Peta lokasi ${location}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                    // Fallback to a simple placeholder
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzY2NzM4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk1hcCBub3QgYXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4=';
                }}
            />
        </div>
    );
}

// Utility component for address display with simple location link
export function LocationDisplay({ location, showMap = true }: { location: string; showMap?: boolean }) {
    const encodedLocation = encodeURIComponent(`${location}, Villa Windaro Permai, Bandung`);
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedLocation}`;
    const openStreetMapUrl = `https://www.openstreetmap.org/search?query=${encodedLocation}`;

    return (
        <div className="space-y-3">
            <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-gray-500 shrink-0" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 break-words">{location}</p>
                    <div className="flex gap-2 mt-1">
                        <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                        >
                            Buka di Google Maps
                        </a>
                        <span className="text-xs text-gray-400">•</span>
                        <a
                            href={openStreetMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                        >
                            Buka di OpenStreetMap
                        </a>
                    </div>
                </div>
            </div>

            {showMap && <SimpleMap location={location} height="h-40" />}
        </div>
    );
}

export default SimpleMap;
