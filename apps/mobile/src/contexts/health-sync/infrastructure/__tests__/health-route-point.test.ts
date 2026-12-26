import { toHealthRoutePoint } from '../healthkit-health-store';

// Plain node: the adapter only imports the HealthKit types and react-native's Platform at load.
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

const at = Date.parse('2026-01-01T07:00:00Z');
const loc = (over: Partial<Parameters<typeof toHealthRoutePoint>[0]> = {}) => ({
  latitude: 52.2,
  longitude: 21,
  date: new Date(at),
  altitude: 110,
  verticalAccuracy: 4,
  horizontalAccuracy: 5,
  speed: 3,
  ...over,
});

describe('toHealthRoutePoint (HealthKit ACL)', () => {
  it('maps a full reading', () => {
    expect(toHealthRoutePoint(loc())).toEqual({ lat: 52.2, lon: 21, t: at, alt: 110, accuracy: 5, speed: 3 });
  });

  it('negative accuracies and speed mean invalid', () => {
    expect(toHealthRoutePoint(loc({ verticalAccuracy: -1, horizontalAccuracy: -1, speed: -1 }))).toMatchObject({
      alt: null,
      accuracy: null,
      speed: null,
    });
  });

  it('drops altitude worse than 20 m vertical accuracy, keeps the rest of the point', () => {
    expect(toHealthRoutePoint(loc({ verticalAccuracy: 20 }))).toMatchObject({ alt: 110 });
    expect(toHealthRoutePoint(loc({ verticalAccuracy: 32 }))).toMatchObject({ alt: null, lat: 52.2, accuracy: 5 });
  });
});
