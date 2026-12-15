import { useEffect, useRef, useState } from 'react';

let googleMapsLoaderPromise = null;
let loadedApiKey = '';
let globalGoogleAuthFailed = false;
const authFailureSubscribers = new Set();

if (typeof window !== 'undefined') {
  const existingHandler = window.gm_authFailure;
  window.gm_authFailure = () => {
    globalGoogleAuthFailed = true;
    authFailureSubscribers.forEach((notify) => notify());
    if (typeof existingHandler === 'function') {
      existingHandler();
    }
  };
}

const loadGoogleMapsApi = (apiKey) => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Maps requires a browser environment.'));
  }
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsLoaderPromise && loadedApiKey === apiKey) {
    return googleMapsLoaderPromise;
  }

  loadedApiKey = apiKey;
  googleMapsLoaderPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-google-maps-loader="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.google?.maps) {
          resolve(window.google.maps);
        } else {
          reject(new Error('Google Maps loaded without maps namespace.'));
        }
      });
      existingScript.addEventListener('error', () => {
        googleMapsLoaderPromise = null;
        reject(new Error('Unable to load Google Maps script.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMapsLoader = 'true';
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        googleMapsLoaderPromise = null;
        reject(new Error('Google Maps loaded without maps namespace.'));
      }
    };
    script.onerror = () => {
      googleMapsLoaderPromise = null;
      reject(new Error('Unable to load Google Maps script.'));
    };
    document.head.appendChild(script);
  });

  return googleMapsLoaderPromise;
};

export default function OutletLocationMap({ latitude, longitude, onLocationChange }) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);
  const latestCoordsRef = useRef({ lat: latitude, lng: longitude });

  const [jsMapReady, setJsMapReady] = useState(false);
  const [jsMapFailed, setJsMapFailed] = useState(() => globalGoogleAuthFailed);

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    latestCoordsRef.current = { lat: latitude, lng: longitude };
  }, [latitude, longitude]);

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current || globalGoogleAuthFailed) return undefined;

    let cancelled = false;
    let authFailed = false;
    const listeners = [];

    const handleAuthFailure = () => {
      authFailed = true;
      if (!cancelled) {
        setJsMapReady(false);
        setJsMapFailed(true);
      }
    };
    authFailureSubscribers.add(handleAuthFailure);

    loadGoogleMapsApi(apiKey)
      .then((maps) => {
        if (cancelled || authFailed || globalGoogleAuthFailed || !mapContainerRef.current) {
          if (!cancelled && (authFailed || globalGoogleAuthFailed)) {
            setJsMapReady(false);
            setJsMapFailed(true);
          }
          return;
        }

        const position = latestCoordsRef.current;
        const map = new maps.Map(mapContainerRef.current, {
          center: position,
          zoom: 16,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });

        const marker = new maps.Marker({
          position,
          map,
          draggable: true,
        });

        listeners.push(
          map.addListener('click', (event) => {
            if (!event?.latLng) return;
            onLocationChangeRef.current?.({
              lat: event.latLng.lat(),
              lng: event.latLng.lng(),
            });
          }),
          marker.addListener('dragend', (event) => {
            if (!event?.latLng) return;
            onLocationChangeRef.current?.({
              lat: event.latLng.lat(),
              lng: event.latLng.lng(),
            });
          }),
        );

        if (cancelled || authFailed || globalGoogleAuthFailed) {
          listeners.forEach((listener) => listener?.remove?.());
          marker.setMap(null);
          if (!cancelled) {
            setJsMapReady(false);
            setJsMapFailed(true);
          }
          return;
        }

        mapInstanceRef.current = map;
        markerInstanceRef.current = marker;
        setJsMapReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setJsMapReady(false);
          setJsMapFailed(true);
        }
      });

    return () => {
      cancelled = true;
      authFailureSubscribers.delete(handleAuthFailure);
      listeners.forEach((listener) => listener?.remove?.());
      if (markerInstanceRef.current) {
        markerInstanceRef.current.setMap(null);
        markerInstanceRef.current = null;
      }
      mapInstanceRef.current = null;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!jsMapReady || !mapInstanceRef.current || !markerInstanceRef.current) return;
    const position = { lat: latitude, lng: longitude };
    markerInstanceRef.current.setPosition(position);
    mapInstanceRef.current.panTo(position);
  }, [latitude, longitude, jsMapReady]);

  const useEmbedFallback = !apiKey || jsMapFailed;
  const queryCoords = `${latitude},${longitude}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(queryCoords)}&z=16&output=embed`;
  const externalGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryCoords)}`;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      {useEmbedFallback ? (
        <iframe
          title="Outlet location on Google Maps"
          src={embedUrl}
          className="h-64 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div ref={mapContainerRef} className="h-64 w-full bg-slate-100" />
      )}
      {!useEmbedFallback && (
        <p className="border-t border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600">
          Drag the marker or click Google Maps to adjust the outlet location.
        </p>
      )}
      <a
        href={externalGoogleMapsUrl}
        target="_blank"
        rel="noreferrer"
        className="block border-t border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-[#0D9488] hover:text-[#0F766E]"
      >
        Open this location in Google Maps
      </a>
    </div>
  );
}
