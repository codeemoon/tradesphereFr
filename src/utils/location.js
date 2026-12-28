export const getCurrentLocation = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) {
    reject(new Error('This browser does not support location access.'));
    return;
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracyMeters: coords.accuracy,
    }),
    (error) => {
      const message = error.code === error.PERMISSION_DENIED
        ? 'Location permission is blocked. Allow location access in your browser and try again.'
        : error.code === error.POSITION_UNAVAILABLE
          ? 'Your current location is unavailable. Check GPS/location services and try again.'
          : 'Could not get your location in time. Move to an open area and try again.';
      reject(new Error(message));
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
  );
});
