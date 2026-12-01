import locations from "./locations.json";
import geography from "./cartography.json";

export const { markers, cities, states } = locations;
export type Marker = typeof markers[number];
export type Point = { x: number; y: number };
export type Bounds = { left: number; right: number; top: number; bottom: number };
export type Camera = { x: number; y: number; width: number; height: number; scale: number };
export type MapNode = Point & { id: string; markers: Marker[]; coincident: boolean };
export const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

// Display projection only. The original coordinates remain unchanged in data.
export function project(lng: number, lat: number): Point {
  return { x: (lng + 60) * 40, y: -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI * 40 };
}

export const markerPoints = new Map(markers.map(marker => [marker.id, project(marker.lng, marker.lat)]));
export const markerById = new Map(markers.map(marker => [marker.id, marker]));
export const cityById = new Map(cities.map(city => [city.id, city]));

export function boundsOf(items: Marker[]): Bounds {
  const points = items.map(marker => markerPoints.get(marker.id)!);
  return {
    left: Math.min(...points.map(p => p.x)), right: Math.max(...points.map(p => p.x)),
    top: Math.min(...points.map(p => p.y)), bottom: Math.max(...points.map(p => p.y)),
  };
}

export function makeCamera(bounds: Bounds, width: number, height: number, zoom = 1, pan: Point = { x: 0, y: 0 }): Camera {
  const aspect = width / height;
  const fittedWidth = Math.max(bounds.right - bounds.left, (bounds.bottom - bounds.top) * aspect, 18) * 1.18;
  const viewWidth = fittedWidth / zoom;
  return {
    x: (bounds.left + bounds.right) / 2 + pan.x - viewWidth / 2,
    y: (bounds.top + bounds.bottom) / 2 + pan.y - viewWidth / aspect / 2,
    width: viewWidth, height: viewWidth / aspect, scale: width / viewWidth,
  };
}

// Cluster only the interactive controls. All source points remain visible below.
// Screen centroids are presentation, never new places or service boundaries.
export function clusterMarkers(items: Marker[], camera: Camera): MapNode[] {
  const radius = 30 / camera.scale;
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
      nearby.coincident = nearby.markers.every(item => { const point = markerPoints.get(item.id)!; return point.x === first.x && point.y === first.y; });
    } else nodes.push({ id: marker.id, ...p, markers: [marker], coincident: true });
  }
  return nodes;
}

export function searchCities(query: string, state = "") {
  const term = normalize(query.trim());
  return cities.filter(city => (!state || city.state === state) && normalize([
    city.name, city.state, ...city.markerIds.map(id => markerById.get(id)!.title),
  ].join(" ")).includes(term)).sort((a, b) => a.name.localeCompare(b.name, "pt-BR") || a.state.localeCompare(b.state));
}

export function citiesForMarkers(items: Marker[], query = "") {
  const ids = new Set(items.map(marker => marker.municipalityId));
  return searchCities(query).filter(city => ids.has(city.id));
}

const abbreviations: Record<string, string> = { "11":"RO","12":"AC","13":"AM","14":"RR","15":"PA","16":"AP","17":"TO","21":"MA","22":"PI","23":"CE","24":"RN","25":"PB","26":"PE","27":"AL","28":"SE","29":"BA","31":"MG","32":"ES","33":"RJ","35":"SP","41":"PR","42":"SC","43":"RS","50":"MS","51":"MT","52":"GO","53":"DF" };
export const statePaths = geography.features.map(feature => {
  const polygons = feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const rings = polygons.flat() as number[][][];
  const points = rings.flat().map(([lng, lat]) => project(lng, lat));
  return {
    id: feature.properties.codarea, abbreviation: abbreviations[feature.properties.codarea],
    d: rings.map(ring => "M" + ring.map(([lng, lat]) => { const p = project(lng, lat); return `${p.x.toFixed(3)},${p.y.toFixed(3)}`; }).join("L") + "Z").join(""),
    label: { x: (Math.min(...points.map(p => p.x)) + Math.max(...points.map(p => p.x))) / 2, y: (Math.min(...points.map(p => p.y)) + Math.max(...points.map(p => p.y))) / 2 },
  };
});
