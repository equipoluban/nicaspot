import React from "react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";

const mapContainerStyle = {
  width: "100%",
  height: "500px",
};

const center = {
  lat: 37.7749, // Latitud por defecto
  lng: -122.4194, // Longitud por defecto
};

export default function GoogleMapComponent({ address }) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: "AIzaSyCjDaJ8KHgbgo_ujQQ4HD6ohJYMNrh8Dvs", // Reemplaza con tu API Key
  });

  if (loadError) return <div>Error al cargar el mapa</div>;
  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      zoom={12}
      center={center}
    >
      <Marker position={center} />
    </GoogleMap>
  );
}
