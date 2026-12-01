// Build the public historical view from the preserved, auditable source.
// This does not approve current coverage or change the reference/prototypes.
const fs = require('node:fs');
const path = require('node:path');
const reference = JSON.parse(fs.readFileSync('docs/referencias/regioes-atendimento-site-antigo.json', 'utf8'));
const geography = JSON.parse(fs.readFileSync('prototypes/regions-history/cartography.json', 'utf8'));
const output = path.resolve('src/features/regions');
fs.mkdirSync(output, { recursive: true });
const cities = reference.municipalities.map(city => ({
  id: city.id, name: city.name, state: city.state, markerIds: city.sourceMarkerIds,
}));
const markers = reference.sourceMarkers.map(marker => {
  const city = reference.municipalities.find(city => city.id === marker.municipalityId);
  return {
    id: marker.id, municipalityId: marker.municipalityId, state: marker.state,
    title: marker.raw.title.trim(), address: marker.raw.address,
    lat: marker.raw.coordinate.lat, lng: marker.raw.coordinate.lng,
    kind: marker.kind,
    note: city.localityReferences.find(locality => locality.sourceMarkerId === marker.id)?.note ?? '',
  };
});
fs.writeFileSync(path.join(output, 'locations.json'), JSON.stringify({
  status: 'historical_pending_current_confirmation',
  source: 'https://www.bellocomercialsp.com.br/regico-de-entrega',
  states: reference.referenceStateIndex.map(group => ({ code: group.state, name: group.name })),
  cities, markers,
}) + '\n');
fs.writeFileSync(path.join(output, 'cartography.json'), JSON.stringify(geography) + '\n');
console.log(`${markers.length} registros originais, ${cities.length} municípios, ${reference.referenceStateIndex.length} UFs. Coordenadas preservadas.`);
