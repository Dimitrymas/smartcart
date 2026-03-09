"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client/react";
import { XIcon, MapPinIcon, LocateIcon, SearchIcon } from "lucide-react";
import { UpdateMyLocationDocument } from "@/shared/api/graphql";
import { useUserStore } from "@/shared/store/user-store";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cx";

interface LocationSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

interface NominatimResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
    address?: {
        road?: string;
        house_number?: string;
        city?: string;
        town?: string;
        village?: string;
    };
}

export function LocationSheet({ isOpen, onClose }: LocationSheetProps) {
    const { t } = useTranslation("shopping");
    const { user, setUser } = useUserStore();

    const [address, setAddress] = useState(user?.locationAddress || "");
    const [isLocating, setIsLocating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
        user?.locationLat && user?.locationLon
            ? { lat: user.locationLat, lon: user.locationLon }
            : null
    );
    const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const [updateLocationMutation] = useMutation(UpdateMyLocationDocument);

    // Search for address suggestions with debounce
    useEffect(() => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (address.length < 3) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        searchTimeoutRef.current = setTimeout(async () => {
            setIsSearching(true);
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&addressdetails=1&limit=5&countrycodes=rs`
                );
                const data: NominatimResult[] = await response.json();
                setSuggestions(data);
                setShowSuggestions(data.length > 0);
            } catch (err) {
                console.error("Address search failed:", err);
                setSuggestions([]);
            } finally {
                setIsSearching(false);
            }
        }, 500);

        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, [address]);

    // Handle suggestion selection
    const handleSelectSuggestion = useCallback((suggestion: NominatimResult) => {
        const lat = parseFloat(suggestion.lat);
        const lon = parseFloat(suggestion.lon);
        setCoords({ lat, lon });

        // Format nice address
        const addr = suggestion.address;
        if (addr) {
            const parts = [];
            if (addr.road) parts.push(addr.road);
            if (addr.house_number) parts.push(addr.house_number);
            if (parts.length > 0) {
                const city = addr.city || addr.town || addr.village;
                if (city) parts.push(city);
                setAddress(parts.join(", "));
            } else {
                setAddress(suggestion.display_name.split(",").slice(0, 3).join(","));
            }
        } else {
            setAddress(suggestion.display_name.split(",").slice(0, 3).join(","));
        }

        setSuggestions([]);
        setShowSuggestions(false);
    }, []);

    // Get current location using browser geolocation
    const handleGetCurrentLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setError(t("geolocationNotSupported"));
            return;
        }

        setIsLocating(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setCoords({ lat: latitude, lon: longitude });

                // Try to reverse geocode using Nominatim (free)
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
                    );
                    const data = await response.json();
                    if (data.address) {
                        const parts = [];
                        if (data.address.road) parts.push(data.address.road);
                        if (data.address.house_number) parts.push(data.address.house_number);
                        if (parts.length > 0) {
                            setAddress(parts.join(", "));
                        } else if (data.display_name) {
                            // Fallback to short display name
                            const shortName = data.display_name.split(",").slice(0, 2).join(",");
                            setAddress(shortName);
                        }
                    }
                } catch {
                    // Geocoding failed, but we still have coords
                    console.error("Reverse geocoding failed");
                }

                setIsLocating(false);
            },
            (err) => {
                console.error("Geolocation error:", err);
                setError(t("geolocationError"));
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, [t]);

    // Save location
    const handleSave = useCallback(async () => {
        if (!coords) {
            setError(t("pleaseSelectLocation"));
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const { data } = await updateLocationMutation({
                variables: {
                    lat: coords.lat,
                    lon: coords.lon,
                    address: address || null,
                },
            });

            if (data?.updateMyLocation) {
                // Update user in store
                setUser({
                    ...user!,
                    locationAddress: data.updateMyLocation.locationAddress,
                    locationLat: data.updateMyLocation.locationLat,
                    locationLon: data.updateMyLocation.locationLon,
                });
            }

            onClose();
        } catch (err) {
            console.error("Failed to update location:", err);
            setError(t("locationUpdateError"));
        } finally {
            setIsSaving(false);
        }
    }, [coords, address, updateLocationMutation, user, setUser, onClose, t]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />

            {/* Sheet */}
            <div
                className={cn(
                    "absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] flex flex-col",
                    "animate-in slide-in-from-bottom duration-300",
                    "min-h-[70vh]"
                )}
            >
                {/* Handle */}
                <div className="flex justify-center pt-3 pb-2">
                    <div className="w-10 h-1 bg-gray-300 rounded-full" />
                </div>

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2"
                    disabled={isSaving}
                >
                    <XIcon className="w-6 h-6 text-shopping-text-muted" />
                </button>

                {/* Content */}
                <div className="px-6 pb-8 pt-2 flex flex-col flex-1">
                    {/* Header */}
                    <h2 className="text-[18px] font-semibold text-shopping-text mb-6">
                        {t("selectLocation")}
                    </h2>

                    {/* Address input with suggestions */}
                    <div className="relative mb-6">
                        <div className="relative">
                            <MapPinIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-shopping-text-muted" />
                            <Input
                                value={address}
                                onChange={(e) => {
                                    setAddress(e.target.value);
                                    // Reset coords when user types manually
                                    setCoords(null);
                                }}
                                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                                onBlur={() => {
                                    // Delay to allow click on suggestion
                                    setTimeout(() => setShowSuggestions(false), 200);
                                }}
                                placeholder={t("enterAddress")}
                                className="pl-12 pr-12 h-12 text-[16px]"
                                disabled={isLocating || isSaving}
                            />
                            {isSearching && (
                                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                    <Spinner className="w-5 h-5" />
                                </div>
                            )}
                        </div>

                        {/* Suggestions dropdown */}
                        {showSuggestions && suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-10 max-h-[280px] overflow-y-auto">
                                {suggestions.map((suggestion) => (
                                    <button
                                        key={suggestion.place_id}
                                        onClick={() => handleSelectSuggestion(suggestion)}
                                        className="w-full px-4 py-3 text-left text-[15px] hover:bg-gray-50 flex items-start gap-3 border-b border-gray-100 last:border-b-0"
                                    >
                                        <SearchIcon className="w-5 h-5 mt-0.5 text-shopping-text-muted flex-shrink-0" />
                                        <span className="text-shopping-text line-clamp-2">
                                            {suggestion.display_name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Current location button */}
                    <button
                        onClick={handleGetCurrentLocation}
                        disabled={isLocating || isSaving}
                        className="flex items-center gap-3 text-brand-600 mb-6 disabled:opacity-50 py-2"
                    >
                        {isLocating ? (
                            <Spinner className="w-6 h-6" />
                        ) : (
                            <LocateIcon className="w-6 h-6" />
                        )}
                        <span className="text-[16px] font-medium">
                            {isLocating ? t("locating") : t("useCurrentLocation")}
                        </span>
                    </button>

                    {/* Coordinates display */}
                    {coords && (
                        <p className="text-[14px] text-shopping-text-muted mb-4">
                            {t("coordinates")}: {coords.lat.toFixed(6)}, {coords.lon.toFixed(6)}
                        </p>
                    )}

                    {/* Error message */}
                    {error && <p className="text-[14px] text-red-500 mb-4">{error}</p>}

                    {/* Spacer to push button to bottom */}
                    <div className="flex-1" />

                    {/* Save button */}
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || !coords}
                        className="w-full h-12 text-[16px]"
                    >
                        {isSaving ? <Spinner className="w-5 h-5" /> : t("saveLocation")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
