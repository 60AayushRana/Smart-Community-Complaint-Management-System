import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '400px'
};

// Default center (can be overridden by props)
const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060
};

function MapComponent({ 
  locations = [], 
  center = defaultCenter, 
  zoom = 12,
  height = '400px',
  showInfoWindow = true,
  onMarkerClick = null,
  interactive = true
}) {
  const [map, setMap] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  
  // Load Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  // Handle map load
  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  // Handle map unmount
  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  // Fit bounds to markers when locations or map changes
  useEffect(() => {
    if (map && locations.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      locations.forEach(location => {
        bounds.extend(new window.google.maps.LatLng(
          location.lat || location.latitude,
          location.lng || location.longitude
        ));
      });
      map.fitBounds(bounds);
      
      // If only one location, set appropriate zoom level
      if (locations.length === 1) {
        map.setZoom(15);
      }
    }
  }, [map, locations]);

  // Handle marker click
  const handleMarkerClick = (location) => {
    setSelectedLocation(location);
    if (onMarkerClick) {
      onMarkerClick(location);
    }
  };

  // Handle info window close
  const handleInfoWindowClose = () => {
    setSelectedLocation(null);
  };

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4">
        <p>Error loading maps. Please check your API key.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center" style={{ height }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm">
      <GoogleMap
        mapContainerStyle={{ ...containerStyle, height }}
        center={center}
        zoom={zoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          fullscreenControl: interactive,
          streetViewControl: interactive,
          mapTypeControl: interactive,
          zoomControl: interactive,
          scrollwheel: interactive,
          draggable: interactive,
          clickableIcons: interactive,
          disableDefaultUI: !interactive,
        }}
      >
        {locations.map((location, index) => (
          <Marker
            key={location.id || index}
            position={{
              lat: parseFloat(location.lat || location.latitude),
              lng: parseFloat(location.lng || location.longitude)
            }}
            onClick={() => handleMarkerClick(location)}
            icon={{
              url: location.status === 'resolved' 
                ? 'https://maps.google.com/mapfiles/ms/icons/green-dot.png' 
                : location.status === 'in-progress'
                ? 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
                : 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
              scaledSize: new window.google.maps.Size(40, 40)
            }}
          />
        ))}

        {showInfoWindow && selectedLocation && (
          <InfoWindow
            position={{
              lat: parseFloat(selectedLocation.lat || selectedLocation.latitude),
              lng: parseFloat(selectedLocation.lng || selectedLocation.longitude)
            }}
            onCloseClick={handleInfoWindowClose}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-medium text-gray-900">{selectedLocation.title}</h3>
              {selectedLocation.category && (
                <p className="text-xs text-gray-500 mt-1">
                  Category: {selectedLocation.category}
                </p>
              )}
              {selectedLocation.status && (
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    selectedLocation.status === 'resolved' 
                      ? 'bg-green-100 text-green-800' 
                      : selectedLocation.status === 'in-progress' 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedLocation.status.charAt(0).toUpperCase() + selectedLocation.status.slice(1)}
                  </span>
                </div>
              )}
              {selectedLocation.description && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {selectedLocation.description}
                </p>
              )}
              {selectedLocation.id && (
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = `/complaints/${selectedLocation.id}`;
                  }}
                  className="mt-2 text-xs text-primary hover:text-primary/90 font-medium"
                >
                  View Details
                </button>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export default MapComponent;