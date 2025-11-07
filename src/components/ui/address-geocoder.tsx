"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Search, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface GeocodingResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    country?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    road?: string;
    house_number?: string;
    postcode?: string;
  };
}

interface AddressData {
  fullAddress: string;
  latitude: number;
  longitude: number;
  country: string;
  city: string;
  area: string;
  street: string;
  buildingNo: string;
}

interface AddressGeocoderProps {
  onAddressSelect: (address: AddressData) => void;
  initialAddress?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function AddressGeocoder({
  onAddressSelect,
  initialAddress = "",
  disabled = false,
  placeholder = "Enter address to search...",
}: AddressGeocoderProps) {
  const [searchQuery, setSearchQuery] = useState(initialAddress);
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Debounced search function
  const performSearch = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Using Nominatim (OpenStreetMap) geocoding service
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
          new URLSearchParams({
            q: query,
            format: "json",
            addressdetails: "1",
            limit: "5",
            // countrycodes can be added here to restrict to specific countries if needed
          }).toString(),
        {
          headers: {
            "User-Agent": "UPZ-Dashboard/1.0", // Required by Nominatim
          },
        },
      );

      if (!response.ok) {
        throw new Error("Geocoding service unavailable");
      }

      const data: GeocodingResult[] = await response.json();
      setResults(data);
      setShowResults(data.length > 0);
    } catch (err) {
      console.error("Geocoding error:", err);
      setError("Unable to search addresses. Please try again.");
      setResults([]);
      setShowResults(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle input change with debouncing
  const handleInputChange = (value: string) => {
    setSearchQuery(value);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value);
    }, 500);
  };

  // Handle address selection
  const handleAddressSelect = (result: GeocodingResult) => {
    const latitude = parseFloat(result.lat);
    const longitude = parseFloat(result.lon);

    // Extract address components with fallbacks
    const address = result.address || {};
    const country = address.country || "";
    const city = address.city || address.town || address.village || "";
    const area = address.state || "";
    const street = address.road || "";
    const buildingNo = address.house_number || "";

    const addressData: AddressData = {
      fullAddress: result.display_name,
      latitude,
      longitude,
      country,
      city,
      area,
      street,
      buildingNo,
    };

    // Update search query to selected address
    setSearchQuery(result.display_name);
    setShowResults(false);
    setResults([]);

    // Call parent callback
    onAddressSelect(addressData);

    toast.success("Address selected successfully");
  };

  // Handle manual search button click
  const handleManualSearch = () => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  };

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-2">
      <Label htmlFor="address-search">
        Address Search
        <span className="text-muted-foreground ml-2 text-xs">
          (Search to auto-fill coordinates)
        </span>
      </Label>

      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="address-search"
              value={searchQuery}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={placeholder}
              disabled={disabled}
              className="pr-10"
            />
            {isLoading ? (
              <Loader2 className="text-muted-foreground absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 transform animate-spin" />
            ) : (
              <MapPin className="text-muted-foreground absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 transform" />
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleManualSearch}
            disabled={disabled || isLoading || !searchQuery.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Error message */}
        {error && (
          <div className="text-destructive mt-2 flex items-center gap-2 text-sm">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {/* Search results */}
        {showResults && results.length > 0 && (
          <div
            ref={resultsRef}
            className="absolute top-full right-0 left-0 z-50 mt-1"
          >
            <Card className="max-h-60 overflow-y-auto border shadow-lg">
              <div className="p-2">
                {results.map((result, index) => (
                  <button
                    key={index}
                    type="button"
                    className="hover:bg-muted w-full rounded-md p-3 text-left transition-colors"
                    onClick={() => handleAddressSelect(result)}
                  >
                    <div className="flex items-start gap-2">
                      <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {result.display_name}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          Lat: {parseFloat(result.lat).toFixed(6)}, Lon:{" "}
                          {parseFloat(result.lon).toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* No results message */}
        {showResults &&
          results.length === 0 &&
          !isLoading &&
          searchQuery.length >= 3 && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1">
              <Card className="border shadow-lg">
                <div className="text-muted-foreground p-4 text-center text-sm">
                  No addresses found. Try a different search term.
                </div>
              </Card>
            </div>
          )}
      </div>

      <p className="text-muted-foreground text-xs">
        Start typing an address to search and auto-fill location details and
        coordinates.
      </p>
    </div>
  );
}
