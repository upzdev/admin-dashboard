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
          format: 'json',
          addressdetails: '1',
          limit: '5',
          // countrycodes can be added here to restrict to specific countries if needed
        }).toString(),
        {
          headers: {
            'User-Agent': 'UPZ-Dashboard/1.0', // Required by Nominatim
          },
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }

      const data: GeocodingResult[] = await response.json();
      setResults(data);
      setShowResults(data.length > 0);
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Unable to search addresses. Please try again.');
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
    const country = address.country || '';
    const city = address.city || address.town || address.village || '';
    const area = address.state || '';
    const street = address.road || '';
    const buildingNo = address.house_number || '';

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
      if (resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
        <span className="text-xs text-muted-foreground ml-2">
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
              <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <MapPin className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
          <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {/* Search results */}
        {showResults && results.length > 0 && (
          <div ref={resultsRef} className="absolute top-full left-0 right-0 z-50 mt-1">
            <Card className="max-h-60 overflow-y-auto border shadow-lg">
              <div className="p-2">
                {results.map((result, index) => (
                  <button
                    key={index}
                    type="button"
                    className="w-full text-left p-3 hover:bg-muted rounded-md transition-colors"
                    onClick={() => handleAddressSelect(result)}
                  >
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {result.display_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Lat: {parseFloat(result.lat).toFixed(6)}, 
                          Lon: {parseFloat(result.lon).toFixed(6)}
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
        {showResults && results.length === 0 && !isLoading && searchQuery.length >= 3 && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1">
            <Card className="border shadow-lg">
              <div className="p-4 text-center text-sm text-muted-foreground">
                No addresses found. Try a different search term.
              </div>
            </Card>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Start typing an address to search and auto-fill location details and coordinates.
      </p>
    </div>
  );
}