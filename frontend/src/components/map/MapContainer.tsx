"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/utils";
import { useCascadeStore } from "@/store/cascade.store";

// ==============================================================
// Leaflet Map Container — Dynamic Disaster Map
// Centers automatically and renders real-time OSM components.
// Hides overlays and alerts when the scenario is Normal.
// ==============================================================

interface WeatherData {
  city: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  weather: string;
  description: string;
  icon: string;
}

interface PredictionData {
  probability: number;
  confidence: number;
  impact: string;
  time_remaining: string;
  reason: string;
}

interface MapContainerProps {
  center?: [number, number];
  zoom?: number;
  className?: string;
  height?: string;
  weatherData?: WeatherData | null;
  predictionData?: PredictionData | null;
  assets?: any[] | null;
  roads?: any[] | null;
  isEmergencyActive?: boolean;
}

function resolveDynamicAssetState(
  asset: any,
  step: number,
  isEmergency: boolean
) {
  if (!isEmergency || step === 0) {
    return {
      status: "normal" as const,
      load: asset.baseLoad || "Standby",
      details: asset.baseDetails || "Operational standby."
    };
  }
  const idNum = parseInt(asset.id.replace(/\D/g, "")) || 1;
  const triggerStepStressed = (idNum % 2) + 1; // Step 1 or 2
  const triggerStepCritical = triggerStepStressed + 2; // Step 3 or 4
  
  if (step >= 5) {
    return {
      status: "failed" as const,
      load: "98% (Failed)",
      details: "System overloaded. Auxiliary power grids failed."
    };
  } else if (step >= triggerStepCritical) {
    return {
      status: "critical" as const,
      load: "89% (Critical)",
      details: "Critical capacity thresholds exceeded."
    };
  } else if (step >= triggerStepStressed) {
    return {
      status: "stressed" as const,
      load: "68% (Stressed)",
      details: "Elevated load profiles registered."
    };
  }
  return {
    status: "normal" as const,
    load: asset.baseLoad || "Normal",
    details: asset.baseDetails || "Operational standby."
  };
}

function buildIconHtml(asset: any, status: "normal" | "stressed" | "critical" | "failed"): string {
  const letter = asset.type[0].toUpperCase();

  const BASE_COLORS: Record<string, string> = {
    hospital: "bg-emerald-500 animate-pulse",
    shelter:  "bg-cyan-500",
    police:   "bg-blue-500",
    fire:     "bg-amber-500",
  };

  if (status === "failed") {
    return `<div class="relative flex items-center justify-center w-9 h-9 rounded-full border-2 border-red-500 bg-red-700 text-white font-bold text-sm shadow-lg">
      ${letter}
      <span class="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-900 text-[9px] font-bold text-white border border-black">✖</span>
      <span class="absolute inset-0 rounded-full animate-ping bg-red-500 opacity-30"></span>
    </div>`;
  }
  if (status === "critical") {
    return `<div class="relative flex items-center justify-center w-9 h-9 rounded-full border-2 border-orange-400 bg-orange-600 text-white font-bold text-sm shadow-lg">
      ${letter}
      <span class="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-800 text-[9px] font-bold text-white border border-black">!</span>
      <span class="absolute inset-0 rounded-full animate-pulse bg-orange-400 opacity-20"></span>
    </div>`;
  }
  if (status === "stressed") {
    return `<div class="relative flex items-center justify-center w-9 h-9 rounded-full border-2 border-yellow-400 bg-yellow-500 text-slate-900 font-bold text-sm shadow-lg">
      ${letter}
      <span class="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-yellow-700 text-[9px] font-bold text-white border border-black">~</span>
    </div>`;
  }
  return `<div class="flex items-center justify-center w-9 h-9 rounded-full border-2 border-slate-700 ${BASE_COLORS[asset.type] || "bg-slate-500"} text-white font-bold text-sm shadow-md">
    ${letter}
  </div>`;
}

const FLOOD_RADIUS_PER_STEP = [0, 300, 700, 1200, 1900, 2800];

export function MapContainer({
  className,
  height = "h-full",
  weatherData,
  predictionData,
  assets,
  roads,
  isEmergencyActive: propsEmergencyActive,
}: MapContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRefs = useRef<Record<string, L.Marker>>({});
  const floodCircleRef = useRef<L.Circle | null>(null);
  const roadLayerRef = useRef<L.Polyline[]>([]);

  // Telemetry Weather & Risk markers
  const weatherMarkerRef = useRef<L.Marker | null>(null);
  const riskMarkerRef = useRef<L.Marker | null>(null);

  const { simulationStep, mapCenter, mapZoom, operatingMode } = useCascadeStore();

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, { zoomControl: false }).setView(mapCenter, mapZoom);
    mapRef.current = map;

    L.control.zoom({ position: "bottomright" }).addTo(map);

    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: "abcd",
        maxZoom: 20,
      }
    ).addTo(map);

    // Flood circle init
    const floodOrigin: L.LatLngExpression = [mapCenter[0], mapCenter[1]];
    floodCircleRef.current = L.circle(floodOrigin, {
      radius: 0,
      color: "#ef4444",
      fillColor: "#ef4444",
      fillOpacity: 0,
      weight: 2,
      dashArray: "4 4",
      opacity: 0,
    }).addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update map viewport centering
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(mapCenter, mapZoom);

    if (floodCircleRef.current) {
      floodCircleRef.current.setLatLng([mapCenter[0], mapCenter[1]]);
    }
  }, [mapCenter, mapZoom]);

  // Update Map Components (Markers, Paths, Circles)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Check if we have an active warning or emergency (using prop if provided, otherwise default to telemetry prediction checks)
    const isEmergencyActive = propsEmergencyActive !== undefined 
      ? propsEmergencyActive 
      : (operatingMode === "simulation" && predictionData && (predictionData.impact === "High" || predictionData.impact === "Critical"));

    // Slight Map Zoom animation during simulation steps
    if (simulationStep > 0 && isEmergencyActive) {
      const targetZoom = mapZoom + Math.min(simulationStep * 0.15, 0.6);
      map.flyTo(mapCenter, targetZoom, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }

    // Determine active assets list (contained entirely in dynamic geolocated lists)
    const activeAssets: any[] = assets || [];

    // Remove obsolete markers
    Object.keys(markerRefs.current).forEach((key) => {
      if (!activeAssets.some((a) => a.id === key)) {
        markerRefs.current[key].remove();
        delete markerRefs.current[key];
      }
    });

    // 1. Render Infrastructure Markers
    activeAssets.forEach((asset) => {
      let marker = markerRefs.current[asset.id];
      const targetLat = asset.lat;
      const targetLon = asset.lon;

      const { status, load, details } = resolveDynamicAssetState(asset, simulationStep, !!isEmergencyActive);

      const markerHtml = buildIconHtml(asset, status);
      const icon = L.divIcon({
        className: "custom-leaflet-marker",
        html: markerHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      if (!marker) {
        marker = L.marker([targetLat, targetLon], { icon }).addTo(map);
        markerRefs.current[asset.id] = marker;
      } else {
        marker.setLatLng([targetLat, targetLon]);
        marker.setIcon(icon);
      }

      marker.off("click");
      marker.bindPopup(buildPopupHtml({ ...asset, status, load, details }), { className: "dark-leaflet-popup" });
    });

    // 2. Render Flood Circle Expansion (Only if warning/emergency is active)
    if (floodCircleRef.current) {
      const targetRadius = isEmergencyActive
        ? FLOOD_RADIUS_PER_STEP[Math.min(simulationStep, FLOOD_RADIUS_PER_STEP.length - 1)]
        : 0;
      
      const currentRadius = floodCircleRef.current.getRadius();
      if (targetRadius !== currentRadius) {
        let r = currentRadius;
        const step = (targetRadius - r) / 10;
        const animFlood = setInterval(() => {
          r += step;
          if ((step > 0 && r >= targetRadius) || (step < 0 && r <= targetRadius)) {
            r = targetRadius;
            clearInterval(animFlood);
          }
          floodCircleRef.current?.setRadius(r);
        }, 50);
      }

      floodCircleRef.current.setStyle({
        color:
          simulationStep >= 4 ? "#ef4444" :
          simulationStep >= 2 ? "#f97316" :
          simulationStep >= 1 ? "#eab308" : "#22c55e",
        fillColor:
          simulationStep >= 4 ? "#ef4444" :
          simulationStep >= 2 ? "#f97316" :
          simulationStep >= 1 ? "#eab308" : "#22c55e",
        fillOpacity: (!isEmergencyActive || simulationStep === 0) ? 0 : 0.08 + simulationStep * 0.02,
        opacity:     (!isEmergencyActive || simulationStep === 0) ? 0 : 0.7,
      });
    }

    // 3. Render Closed Roads (Only if warning/emergency is active)
    roadLayerRef.current.forEach((l) => l.remove());
    roadLayerRef.current = [];

    const activeRoads = (isEmergencyActive && roads) ? roads : [];

    activeRoads.forEach((seg) => {
      if (simulationStep < seg.step) return;
      const severity = simulationStep - seg.step;
      const color =
        severity >= 3 ? "#ef4444" :
        severity >= 1 ? "#f97316" : "#eab308";

      const coords = seg.coords as L.LatLngExpression[];

      const line = L.polyline(coords, {
        color,
        weight: 5,
        opacity: 0.85,
        dashArray: "8 5",
        lineCap: "round",
      }).addTo(map);

      roadLayerRef.current.push(line);
    });

    // 4. Render Weather Telemetry Marker
    if (weatherMarkerRef.current) {
      weatherMarkerRef.current.remove();
      weatherMarkerRef.current = null;
    }
    if (weatherData) {
      const weatherCoords: L.LatLngExpression = [mapCenter[0] + 0.005, mapCenter[1] - 0.008];
      const weatherIcon = L.divIcon({
        className: "custom-leaflet-weather-marker",
        html: `<div class="flex items-center justify-center w-10 h-10 rounded-full border-2 border-sky-400 bg-sky-950/90 text-sky-300 font-bold text-[18px] shadow-lg animate-pulse">
          🌤️
        </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      const wMarker = L.marker(weatherCoords, { icon: weatherIcon }).addTo(map);
      wMarker.bindPopup(`
        <div class="p-2 min-w-[180px] bg-slate-900 text-white font-sans text-xs">
          <div class="border-b border-white/10 pb-1.5 mb-1.5 font-bold flex items-center gap-1.5">
            <span class="text-sky-400">🌤️</span> Live Weather Telemetry
          </div>
          <div class="space-y-1">
            <p><strong class="text-slate-400 font-bold">Temperature:</strong> ${weatherData.temperature.toFixed(1)}°C</p>
            <p><strong class="text-slate-400 font-bold">Humidity:</strong> ${weatherData.humidity}%</p>
            <p><strong class="text-slate-400 font-bold">Wind Speed:</strong> ${weatherData.wind_speed.toFixed(1)} m/s</p>
            <p class="text-sky-300 border-t border-white/10 pt-1 mt-1 capitalize">${weatherData.weather}: ${weatherData.description}</p>
          </div>
        </div>
      `, { className: "dark-leaflet-popup" });
      weatherMarkerRef.current = wMarker;
    }

    // 5. Render AI Flood Risk Marker (Only if warning/emergency is active)
    if (riskMarkerRef.current) {
      riskMarkerRef.current.remove();
      riskMarkerRef.current = null;
    }
    if (predictionData && isEmergencyActive) {
      const riskCoords: L.LatLngExpression = [mapCenter[0] - 0.005, mapCenter[1] + 0.008];
      
      const badgeColors =
        predictionData.impact === "Critical" ? "border-red-500 bg-red-950/90 text-red-400 animate-bounce" :
        predictionData.impact === "High" ? "border-orange-500 bg-orange-950/90 text-orange-400 animate-bounce" :
        predictionData.impact === "Moderate" ? "border-amber-500 bg-amber-950/90 text-amber-400" :
        "border-sky-500 bg-sky-950/90 text-sky-400";

      const riskIcon = L.divIcon({
        className: "custom-leaflet-risk-marker",
        html: `<div class="flex items-center justify-center w-10 h-10 rounded-full border-2 text-[18px] font-bold shadow-lg ${badgeColors}">
          ⚠️
        </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      const rMarker = L.marker(riskCoords, { icon: riskIcon }).addTo(map);
      rMarker.bindPopup(`
        <div class="p-2 min-w-[200px] bg-slate-900 text-white font-sans text-xs">
          <div class="border-b border-white/10 pb-1.5 mb-1.5 font-bold flex items-center gap-1.5">
            <span class="text-red-400">⚠️</span> AI Risk Assessment
          </div>
          <div class="space-y-1">
            <p><strong class="text-slate-400 font-bold">Flood Probability:</strong> ${predictionData.probability}%</p>
            <p><strong class="text-slate-400 font-bold">Estimated Impact:</strong> ${predictionData.impact}</p>
            <p><strong class="text-slate-400 font-bold">Time Remaining:</strong> ${predictionData.time_remaining}</p>
            <p class="text-amber-300 border-t border-white/10 pt-1 mt-1">${predictionData.reason}</p>
          </div>
        </div>
      `, { className: "dark-leaflet-popup" });
      riskMarkerRef.current = rMarker;
    }

  }, [simulationStep, mapCenter, mapZoom, weatherData, predictionData, assets, roads]);

  return (
    <div className={cn("relative w-full rounded-none overflow-hidden bg-[#060a12]", height, className)}>
      <div ref={containerRef} className="w-full h-full z-0" />
    </div>
  );
}

function buildPopupHtml(
  asset: any
): string {
  const statusColor =
    asset.status === "normal"   ? "bg-emerald-500/20 text-emerald-400" :
    asset.status === "stressed" ? "bg-yellow-500/20 text-yellow-400" :
    asset.status === "critical" ? "bg-orange-500/20 text-orange-400" :
    "bg-red-500/20 text-red-400";

  return `
    <div class="p-2 min-w-[220px] bg-slate-900 text-white font-sans">
      <div class="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5 mb-1.5">
        <span class="text-xs font-bold text-white">${asset.name}</span>
        <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${statusColor}">${asset.status || "normal"}</span>
      </div>
      <div class="space-y-1 text-xs">
        <p><strong class="text-slate-400 font-bold">Type:</strong> <span class="capitalize">${asset.type}</span></p>
        <p><strong class="text-slate-400 font-bold">Capacity:</strong> ${asset.capacity}</p>
        <p><strong class="text-slate-400 font-bold">Current Load:</strong> ${asset.load || asset.baseLoad}</p>
        <p class="text-slate-300 mt-1.5 border-t border-white/10 pt-1.5">${asset.details || asset.baseDetails}</p>
      </div>
    </div>
  `;
}
