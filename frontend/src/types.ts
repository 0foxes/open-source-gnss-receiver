export type Satellite = {
  id: number;
  azimuth: number;
  elevation: number;
  snr: number;
  tracked: boolean;
};

export type GPSData = {
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  velocity: number | null;
  satellites: Satellite[];
};
