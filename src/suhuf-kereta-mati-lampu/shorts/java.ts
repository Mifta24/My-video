import { geoMercator, geoPath } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import land50 from "world-atlas/land-50m.json";

// Peta Pulau Jawa sederhana untuk S-11. Data: Natural Earth via paket `world-atlas` (domain publik).
// Proyeksi Mercator dipasang ke kotak Jawa (105,1-114,7 BT; 5,8-8,9 LS), dipotong ke bingkai peta.
const topo = land50 as unknown as Topology;

export const MAP_BOX = { x0: 70, y0: 640, x1: 1010, y1: 1300 } as const;

const projection = geoMercator()
  .fitExtent(
    [
      [100, 830],
      [980, 1160],
    ],
    { type: "MultiPoint", coordinates: [[105.15, -5.85], [114.65, -8.85]] } as unknown as GeoPermissibleObjects,
  )
  .clipExtent([
    [MAP_BOX.x0 - 10, MAP_BOX.y0 - 10],
    [MAP_BOX.x1 + 10, MAP_BOX.y1 + 10],
  ]);

const pathGen = geoPath(projection);

export const JAVA_LAND_D = pathGen(feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects) ?? "";

export const projectJava = (lon: number, lat: number): [number, number] => {
  const p = projection([lon, lat]);
  return p ? [p[0], p[1]] : [0, 0];
};

// Koordinat kota (pusat kota, pembulatan 0,05 derajat).
export const JAKARTA = projectJava(106.85, -6.2);
export const YOGYAKARTA = projectJava(110.37, -7.8);
