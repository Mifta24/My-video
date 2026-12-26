import { geoMercator, geoPath } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import land50 from "world-atlas/land-50m.json";

// Peta Pulau Jawa 16:9 untuk Long #04. Data: Natural Earth via paket `world-atlas` (domain publik).
// Bingkai peta di y 280-870 (di atas zona subtitle).
const topo = land50 as unknown as Topology;

export const MAPL = { x0: 150, y0: 280, x1: 1770, y1: 870 } as const;

const projection = geoMercator()
  .fitExtent(
    [
      [210, 400],
      [1710, 800],
    ],
    { type: "MultiPoint", coordinates: [[105.15, -5.85], [114.65, -8.85]] } as unknown as GeoPermissibleObjects,
  )
  .clipExtent([
    [MAPL.x0 - 10, MAPL.y0 - 10],
    [MAPL.x1 + 10, MAPL.y1 + 10],
  ]);

export const JAVA_D = geoPath(projection)(feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects) ?? "";

const pj = (lon: number, lat: number): [number, number] => {
  const p = projection([lon, lat]);
  return p ? [p[0], p[1]] : [0, 0];
};

// Pusat kota (pembulatan 0,05 derajat). Rute di peta = SKEMA, bukan jalur rel sebenarnya.
export const JKT = pj(106.85, -6.2);
export const CKP = pj(107.45, -6.4);
export const PWT = pj(109.25, -7.42);
export const YOG = pj(110.37, -7.8);
