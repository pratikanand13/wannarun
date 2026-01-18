/**
 * Map Helper Utilities
 * Generate Leaflet map HTML for route visualization
 */

export interface Coordinate {
    latitude: number;
    longitude: number;
    timestamp: number;
    pace?: number;
    speed?: number;
}

export interface MapOptions {
    showCurrentPosition?: boolean;
    showStartMarker?: boolean;
    showEndMarker?: boolean;
    colorByPace?: boolean;
    interactive?: boolean;
    zoomControl?: boolean;
}

/**
 * Generate HTML for displaying a running route on a map
 */
export function generateRouteMapHTML(
    coordinates: Coordinate[],
    options: MapOptions = {}
): string {
    const {
        showCurrentPosition = false,
        showStartMarker = true,
        showEndMarker = true,
        colorByPace = false,
        interactive = true,
        zoomControl = false,
    } = options;

    if (coordinates.length === 0) {
        return generateEmptyMapHTML();
    }

    const center = coordinates[coordinates.length - 1];
    const polylineCoords = coordinates.map(c => `[${c.latitude}, ${c.longitude}]`).join(',');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body { margin: 0; padding: 0; }
    #map { width: 100vw; height: 100vh; background: #1d2c24; }
    .pulse-marker {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #ADFF2F;
      border: 3px solid #000;
      box-shadow: 0 0 0 0 rgba(173, 255, 47, 1);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(173, 255, 47, 0.7);
      }
      70% {
        box-shadow: 0 0 0 15px rgba(173, 255, 47, 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(173, 255, 47, 0);
      }
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      center: [${center.latitude}, ${center.longitude}],
      zoom: 17,
      zoomControl: ${zoomControl},
      attributionControl: false,
      dragging: ${interactive},
      scrollWheelZoom: ${interactive},
      doubleClickZoom: ${interactive},
      touchZoom: ${interactive}
    });
    
    // Dark theme tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);
    
    // Route polyline
    var routeCoords = [${polylineCoords}];
    var polyline = L.polyline(routeCoords, {
      color: '#ADFF2F',
      weight: 4,
      opacity: 0.8,
      smoothFactor: 1
    }).addTo(map);
    
    ${showStartMarker ? `
    // Start marker (green flag)
    var startIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #4CAF50; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; border: 3px solid #000; box-shadow: 0 0 10px rgba(76,175,80,0.8);">🚩</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
    L.marker([${coordinates[0].latitude}, ${coordinates[0].longitude}], {icon: startIcon}).addTo(map);
    ` : ''}
    
    ${showEndMarker && coordinates.length > 1 ? `
    // End marker (red flag)
    var endIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #E74C3C; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; border: 3px solid #000; box-shadow: 0 0 10px rgba(231,76,60,0.8);">🏁</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
    L.marker([${center.latitude}, ${center.longitude}], {icon: endIcon}).addTo(map);
    ` : ''}
    
    ${showCurrentPosition ? `
    // Current position marker (pulsing)
    var currentIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div class="pulse-marker"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    var currentMarker = L.marker([${center.latitude}, ${center.longitude}], {icon: currentIcon}).addTo(map);
    
    // Update current position function (called from React Native)
    window.updateCurrentPosition = function(lat, lng) {
      if (currentMarker) {
        currentMarker.setLatLng([lat, lng]);
        // Always pan to new position for following effect
        map.panTo([lat, lng], {animate: true, duration: 0.25, easeLinearity: 0.5});
      }
    };
    ` : ''}
    
    // Fit map to show entire route (only if more than one point)
    ${coordinates.length > 1 ? 'map.fitBounds(polyline.getBounds(), {padding: [30, 30]});' : ''}
    
    // Update route function (called from React Native)
    window.updateRoute = function(newCoords) {
      if (polyline && newCoords && newCoords.length > 0) {
        polyline.setLatLngs(newCoords);
        // Don't refit bounds during tracking, just follow the marker
        if (${interactive} && newCoords.length > 1) {
          map.fitBounds(polyline.getBounds(), {padding: [30, 30]});
        }
      }
    };
    
    // Log when map is ready
    console.log('Map initialized with', routeCoords.length, 'points');
  </script>
</body>
</html>
`;
}

/**
 * Generate HTML for an empty map (when no route data)
 */
function generateEmptyMapHTML(): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body { margin: 0; padding: 0; }
    #map { width: 100vw; height: 100vh; background: #1d2c24; }
    .waiting-message {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #ADFF2F;
      font-size: 16px;
      font-weight: 600;
      text-align: center;
      z-index: 1000;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div class="waiting-message">
    <div>📍</div>
    <div style="margin-top: 10px;">Waiting for GPS...</div>
  </div>
  <script>
    var map = L.map('map', {
      center: [0, 0],
      zoom: 2,
      zoomControl: false,
      attributionControl: false,
      dragging: false
    });
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);
  </script>
</body>
</html>
`;
}

/**
 * Generate HTML for a static route map (past runs)
 */
export function generateStaticRouteMapHTML(
    coordinates: Coordinate[],
    stats?: {
        distance?: number;
        duration?: number;
        avgPace?: number;
    }
): string {
    if (coordinates.length === 0) {
        return generateEmptyMapHTML();
    }

    const polylineCoords = coordinates.map(c => `[${c.latitude}, ${c.longitude}]`).join(',');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body { margin: 0; padding: 0; }
    #map { width: 100vw; height: 100vh; background: #1d2c24; }
    .stats-overlay {
      position: absolute;
      bottom: 20px;
      left: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.85);
      padding: 16px;
      border-radius: 12px;
      color: white;
      z-index: 1000;
      border: 1px solid rgba(173, 255, 47, 0.3);
    }
    .stat-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .stat-label {
      color: rgba(255, 255, 255, 0.6);
      font-size: 12px;
    }
    .stat-value {
      color: #ADFF2F;
      font-size: 14px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  ${stats ? `
  <div class="stats-overlay">
    ${stats.distance ? `
    <div class="stat-row">
      <span class="stat-label">Distance</span>
      <span class="stat-value">${stats.distance.toFixed(2)} km</span>
    </div>
    ` : ''}
    ${stats.duration ? `
    <div class="stat-row">
      <span class="stat-label">Duration</span>
      <span class="stat-value">${formatDuration(stats.duration)}</span>
    </div>
    ` : ''}
    ${stats.avgPace ? `
    <div class="stat-row">
      <span class="stat-label">Avg Pace</span>
      <span class="stat-value">${stats.avgPace.toFixed(1)} min/km</span>
    </div>
    ` : ''}
  </div>
  ` : ''}
  <script>
    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      touchZoom: true
    });
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);
    
    var routeCoords = [${polylineCoords}];
    var polyline = L.polyline(routeCoords, {
      color: '#ADFF2F',
      weight: 5,
      opacity: 0.9,
      smoothFactor: 1
    }).addTo(map);
    
    // Start marker
    var startIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #4CAF50; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 3px solid #000; box-shadow: 0 0 15px rgba(76,175,80,0.8);">🚩</div>',
      iconSize: [35, 35],
      iconAnchor: [17.5, 17.5]
    });
    L.marker([${coordinates[0].latitude}, ${coordinates[0].longitude}], {icon: startIcon}).addTo(map);
    
    // End marker
    var endIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #E74C3C; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 3px solid #000; box-shadow: 0 0 15px rgba(231,76,60,0.8);">🏁</div>',
      iconSize: [35, 35],
      iconAnchor: [17.5, 17.5]
    });
    L.marker([${coordinates[coordinates.length - 1].latitude}, ${coordinates[coordinates.length - 1].longitude}], {icon: endIcon}).addTo(map);
    
    // Fit to bounds
    map.fitBounds(polyline.getBounds(), {padding: [50, 50]});
  </script>
</body>
</html>
`;
}

/**
 * Format duration helper for map overlay
 */
function formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
