"use client";

import { useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default markers in React Leaflet
delete (
  L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: () => string }
)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface BranchMapProps {
  latitude: number;
  longitude: number;
  branchName: string;
  address?: string;
  className?: string;
}

export function BranchMap({
  latitude,
  longitude,
  branchName,
  address,
  className = "h-64 w-full rounded-lg",
}: BranchMapProps) {
  const mapRef = useRef<L.Map | null>(null);

  // Validate coordinates
  const isValidCoordinate = (lat: number, lng: number) => {
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  };

  if (!isValidCoordinate(latitude, longitude)) {
    return (
      <div
        className={`${className} bg-muted flex items-center justify-center rounded-lg border`}
      >
        <p className="text-muted-foreground text-sm">
          Invalid coordinates provided
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]}>
          <Popup>
            <div className="text-sm">
              <p className="font-medium">{branchName}</p>
              {address && <p className="text-muted-foreground">{address}</p>}
              <p className="text-muted-foreground mt-1 text-xs">
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
