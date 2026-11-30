import reference from "../../docs/referencias/regioes-atendimento-site-antigo.json";
import geography from "./cartography.json";

export const historicalData = reference;
export type HistoricalMarker = typeof reference.sourceMarkers[number];
export type Point = { x: number; y: number };
export type Bounds = { left: number; right: number; top: number; bottom: number };
export type Camera = { x: number; y: number; width: number; height: number; scale: number };
export type MapNode = Point & { id: string; markers: HistoricalMarker[]; coincident: boolean };

// Web Mercator for display only. Original lat/lng are never mutated or rounded.
export function project(lng: number, lat: number): Point {
  return { x: (lng + 60) * 40, y: -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI * 40 };
}

export const markers = reference.sourceMarkers;
export const markerPoints = new Map(markers.map(marker => [marker.id, project(marker.raw.coordinate.lng, marker.raw.coordinate.lat)]));
export const municipalities = new Map(reference.municipalities.map(city => [city.id, city]));
export const markerById = new Map(markers.map(marker => [marker.id, marker]));

export function boundsOf(items: HistoricalMarker[]): Bounds {
  const points = items.map(marker => markerPoints.get(marker.id)!);
  return {
    left: Math.min(...points.map(p => p.x)), right: Math.max(...points.map(p => p.x)),
    top: Math.min(...points.map(p => p.y)), bottom: Math.max(...points.map(p => p.y)),
  };
}

export function makeCamera(bounds: Bounds, width: number, height: number, zoom: number, pan: Point): Camera {
  const aspect = width / height;
  const fittedWidth = Math.max(bounds.right - bounds.left, (bounds.bottom - bounds.top) * aspect, 18) * 1.28;
  const viewWidth = fittedWidth / zoom;
  return {
    x: (bounds.left + bounds.right) / 2 + pan.x - viewWidth / 2,
    y: (bounds.top + bounds.bottom) / 2 + pan.y - viewWidth / aspect / 2,
    width: viewWidth, height: viewWidth / aspect, scale: width / viewWidth,
  };
}

// Screen-space clustering is presentation only. Centroids locate cluster
// controls, not source records; membership always retains every original id.
export function clusterMarkers(items: HistoricalMarker[], camera: Camera): MapNode[] {
  const radius = 42 / camera.scale;
  const nodes: MapNode[] = [];
  for (const marker of items) {
    const p = markerPoints.get(marker.id)!;
    if (p.x < camera.x - radius || p.x > camera.x + camera.width + radius || p.y < camera.y - radius || p.y > camera.y + camera.height + radius) continue;
    const nearby = nodes.find(node => Math.hypot(node.x - p.x, node.y - p.y) < radius);
    if (nearby) {
      const n = nearby.markers.length;
      nearby.x = (nearby.x * n + p.x) / (n + 1);
      nearby.y = (nearby.y * n + p.y) / (n + 1);
      nearby.markers.push(marker);
      const first = markerPoints.get(nearby.markers[0].id)!;
      nearby.coincident = nearby.markers.every(m => { const point = markerPoints.get(m.id)!; return point.x === first.x && point.y === first.y; });
    } else nodes.push({ id: marker.id, ...p, markers: [marker], coincident: true });
  }
  return nodes;
}

const stateNames: Record<string, string> = { "11":"RO","12":"AC","13":"AM","14":"RR","15":"PA","16":"AP","17":"TO","21":"MA","22":"PI","23":"CE","24":"RN","25":"PB","26":"PE","27":"AL","28":"SE","29":"BA","31":"MG","32":"ES","33":"RJ","35":"SP","41":"PR","42":"SC","43":"RS","50":"MS","51":"MT","52":"GO","53":"DF" };

export const statePaths = geography.features.map(feature => {
  const polygons = feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const rings = polygons.flat() as number[][][];
  const allPoints = rings.flat().map(([lng, lat]) => project(lng, lat));
  return {
    id: feature.properties.codarea,
    abbreviation: stateNames[feature.properties.codarea],
    d: rings.map(ring => "M" + ring.map(([lng, lat]) => { const p = project(lng, lat); return `${p.x.toFixed(3)},${p.y.toFixed(3)}`; }).join("L") + "Z").join(""),
    label: { x: (Math.min(...allPoints.map(p => p.x)) + Math.max(...allPoints.map(p => p.x))) / 2, y: (Math.min(...allPoints.map(p => p.y)) + Math.max(...allPoints.map(p => p.y))) / 2 },
  };
});
