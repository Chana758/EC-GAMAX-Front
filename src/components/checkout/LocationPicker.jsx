import React, { useEffect, useState } from "react";
import { APIProvider, Map as GoogleMap, useMap } from "@vis.gl/react-google-maps";
import { MapPin, LocateFixed, Loader2, X, ExternalLink, Layers } from "lucide-react";

// Optional delivery pin. With VITE_GOOGLE_MAPS_API_KEY: a map with a pin in the
// middle (move the map under the pin, like ride apps). Without a key: GPS only.
// value = { latitude, longitude } or null. The server checks the same Cambodia box.
const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const BOX = { latMin: 9.5, latMax: 14.8, lngMin: 102.2, lngMax: 107.8 };
const inCambodia = (lat, lng) => lat >= BOX.latMin && lat <= BOX.latMax && lng >= BOX.lngMin && lng <= BOX.lngMax;
const round7 = (n) => Math.round(n * 1e7) / 1e7;

// Where the map opens before the customer moves it: the chosen province's main town
const PROVINCE_CENTERS = {
  "Phnom Penh": [11.5564, 104.9282],
  Kandal: [11.4833, 104.95],
  "Kampong Speu": [11.4533, 104.5209],
  Takeo: [10.9908, 104.785],
  "Prey Veng": [11.4868, 105.3253],
  "Svay Rieng": [11.0879, 105.7993],
  "Kampong Cham": [11.9934, 105.4635],
  "Tboung Khmum": [11.9125, 105.6531],
  "Kampong Chhnang": [12.2505, 104.6666],
  "Kampong Thom": [12.7111, 104.8887],
  Kampot: [10.6104, 104.1815],
  Kep: [10.4829, 104.3167],
  "Preah Sihanouk": [10.6093, 103.5296],
  "Siem Reap": [13.3671, 103.8448],
  Battambang: [13.0957, 103.2022],
  Pursat: [12.5388, 103.9192],
  "Koh Kong": [11.6153, 102.9838],
  Pailin: [12.8489, 102.6093],
  "Banteay Meanchey": [13.5859, 102.9737],
  "Oddar Meanchey": [14.1818, 103.5176],
  "Preah Vihear": [13.8077, 104.98],
  "Stung Treng": [13.5259, 105.9683],
  Kratie: [12.4881, 106.0188],
  Mondulkiri: [12.4558, 107.1881],
  Ratanakiri: [13.7394, 106.9873],
};

const mapsLink = (v) => `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}`;

// Browser GPS -> { latitude, longitude }. Needs HTTPS (or localhost).
const locate = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Your browser can't share its location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: round7(pos.coords.latitude), longitude: round7(pos.coords.longitude) }),
      (err) =>
        reject(
          new Error(
            err.code === err.PERMISSION_DENIED
              ? "Location is blocked. Allow it in your browser settings, or move the map to your place."
              : "Couldn't get your location. Try again outside or near a window, or move the map."
          )
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  });

// Moves the map when the pin comes from GPS
const FlyTo = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !target) return;
    map.panTo({ lat: target.latitude, lng: target.longitude });
    if ((map.getZoom() ?? 0) < 17) map.setZoom(17);
  }, [map, target]);
  return null;
};

const PinMap = ({ value, province, onPick, onError }) => {
  const [flyTarget, setFlyTarget] = useState(null);
  const [moving, setMoving] = useState(false);
  const [satellite, setSatellite] = useState(false);
  const [locating, setLocating] = useState(false);

  const start = value
    ? { lat: value.latitude, lng: value.longitude }
    : (([lat, lng]) => ({ lat, lng }))(PROVINCE_CENTERS[province] ?? PROVINCE_CENTERS["Phnom Penh"]);

  const commit = (lat, lng) => {
    if (!inCambodia(lat, lng)) {
      onError("The pin must be in Cambodia.");
      return;
    }
    onError("");
    onPick({ latitude: round7(lat), longitude: round7(lng) });
  };

  const useGps = async () => {
    setLocating(true);
    onError("");
    try {
      const spot = await locate();
      if (!inCambodia(spot.latitude, spot.longitude)) throw new Error("Your location seems to be outside Cambodia. Move the map instead.");
      setFlyTarget(spot);
      onPick(spot);
    } catch (err) {
      onError(err.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="relative h-64 sm:h-72 overflow-hidden rounded-xl border-2 border-gray-100 bg-gray-100">
      <APIProvider apiKey={MAPS_KEY}>
        <GoogleMap
          defaultCenter={start}
          defaultZoom={value ? 17 : province ? 14 : 12}
          mapTypeId={satellite ? "hybrid" : "roadmap"}
          gestureHandling="greedy"
          disableDefaultUI
          zoomControl
          clickableIcons={false}
          onDragstart={() => setMoving(true)}
          onDragend={(ev) => {
            setMoving(false);
            const c = ev.map.getCenter();
            if (c) commit(c.lat(), c.lng());
          }}
          onClick={(ev) => {
            const p = ev.detail.latLng;
            if (!p) return;
            ev.map.panTo(p);
            commit(p.lat, p.lng);
          }}
          className="h-full w-full"
        />
        <FlyTo target={flyTarget} />
      </APIProvider>

      {/* The pin stays in the middle: its tip is the delivery spot */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <MapPin
          size={40}
          strokeWidth={2.2}
          className={`drop-shadow-md transition-transform ${moving ? "-translate-y-2" : ""} ${
            value ? "fill-orange-600 text-white" : "fill-gray-400 text-white"
          }`}
        />
      </div>
      <span className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40" />

      {!value && !moving && (
        <p className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-gray-900/85 px-3 py-1.5 text-[11px] font-bold text-white">
          Move the map to put the pin on your door
        </p>
      )}

      <button
        type="button"
        onClick={() => setSatellite((s) => !s)}
        className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px] font-bold text-gray-700 shadow-md hover:text-orange-600"
      >
        <Layers size={14} /> {satellite ? "Map" : "Satellite"}
      </button>
      <button
        type="button"
        onClick={useGps}
        disabled={locating}
        className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px] font-bold text-gray-700 shadow-md hover:text-orange-600 disabled:opacity-60"
      >
        {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />} My location
      </button>
    </div>
  );
};

const LocationPicker = ({ value, province, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [locating, setLocating] = useState(false);

  // No map key: GPS is the way to pin
  const pinWithGps = async () => {
    setLocating(true);
    setMessage("");
    try {
      const spot = await locate();
      if (!inCambodia(spot.latitude, spot.longitude)) throw new Error("Your location seems to be outside Cambodia.");
      onChange(spot);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLocating(false);
    }
  };

  const shownError = message || error;

  // Closed: one quiet line (the pin is optional)
  if (!open) {
    return (
      <div>
        {value ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-green-100 bg-green-50/60 px-4 py-3">
            <MapPin size={16} className="shrink-0 fill-green-600 text-white" />
            <span className="text-xs font-bold text-green-800">Location pinned</span>
            <a href={mapsLink(value)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-500 hover:text-orange-600">
              View <ExternalLink size={11} />
            </a>
            <span className="ml-auto flex gap-3">
              <button type="button" onClick={() => (MAPS_KEY ? setOpen(true) : pinWithGps())} className="text-[11px] font-bold text-orange-600 hover:underline">
                Change
              </button>
              <button type="button" onClick={() => onChange(null)} className="text-[11px] font-bold text-gray-400 hover:text-red-500">
                Remove
              </button>
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => (MAPS_KEY ? setOpen(true) : pinWithGps())}
            disabled={locating}
            className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-gray-200 px-4 py-3 text-left transition-colors hover:border-orange-300 hover:bg-orange-50/40 disabled:opacity-60"
          >
            {locating ? <Loader2 size={18} className="shrink-0 animate-spin text-orange-600" /> : <MapPin size={18} className="shrink-0 text-orange-600" />}
            <span>
              <span className="block text-xs font-black text-gray-800">
                {MAPS_KEY ? "Pin your location on the map" : "Use my current location"}
                <span className="ml-1 font-medium text-gray-400">(optional)</span>
              </span>
              <span className="block text-[11px] text-gray-500">Helps the driver find you faster.</span>
            </span>
          </button>
        )}
        {shownError && <p className="mt-1 text-xs font-medium text-red-500">{shownError}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <PinMap value={value} province={province} onPick={onChange} onError={setMessage} />
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-gray-500">
          {value ? "Pinned. The driver gets this spot with your address." : "Drag the map, tap a spot, or use My location."}
        </p>
        <div className="flex shrink-0 gap-3">
          {value && (
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-red-500">
              <X size={12} /> Remove
            </button>
          )}
          <button type="button" onClick={() => setOpen(false)} className="text-[11px] font-black uppercase tracking-widest text-orange-600 hover:underline">
            Done
          </button>
        </div>
      </div>
      {shownError && <p className="text-xs font-medium text-red-500">{shownError}</p>}
    </div>
  );
};

export default LocationPicker;
