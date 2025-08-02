import { useGeolocated } from "react-geolocated";
import { useState } from "react";

export function useReverseGeolocation() {
  const { coords, isGeolocationAvailable, isGeolocationEnabled } =
    useGeolocated({
      positionOptions: { enableHighAccuracy: true },
      userDecisionTimeout: 5000,
    });

  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function fetchAddress(lat, lon) {
    try {
      const res = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lon}&key=16b292c73ec449df96cc7e7dee59883f`
      );
      const data = await res.json();

      if (data && data.results && data.results.length > 0) {
        return data.results[0].formatted; // full detailed address
      }
      return "";
    } catch {
      alert("Failed to receive address");
      return "";
    }
  }

  async function resolveLocation() {
    if (!coords) return;
    setIsLoading(true);
    const result = await fetchAddress(coords.latitude, coords.longitude);
    setAddress(result);
    setIsLoading(false);
  }

  return {
    coords,
    isGeolocationAvailable,
    isGeolocationEnabled,
    address,
    isLoading,
    resolveLocation,
  };
}
