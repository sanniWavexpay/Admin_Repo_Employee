export interface GpsCoords {
  latitude: number;
  longitude: number;
}

/**
 * Request current browser GPS coordinates with a single clean prompt
 * compatible with Desktop (Wi-Fi/OS Location) and Mobile browsers.
 */
export const getCurrentCoordinates = (): Promise<GpsCoords> => {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' ||!navigator.geolocation) {
      reject(new Error('GPS Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        const detail = err?.message ? ` (${err.message})` : '';
        if (err.code === 1) {
          reject(new Error(`Location permission denied! Click Site Settings -> Location -> Allow and reload.${detail}`));
        } else if (err.code === 2) {
          reject(new Error(`Device location unavailable. Enable Device Location Services.${detail}`));
        } else {
          reject(new Error(`Location lookup timed out.${detail}`));
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 120000,
      }
    );
  });
};
