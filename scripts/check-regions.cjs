const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

// Execute the actual map model without adding a test framework dependency.
const filename = path.resolve('src/features/regions/mapModel.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2023 },
}).outputText;
const modelModule = new Module(filename, module);
modelModule.filename = filename;
modelModule.paths = Module._nodeModulePaths(path.dirname(filename));
modelModule._compile(compiled, filename);
const model = modelModule.exports;
const source = JSON.parse(fs.readFileSync('docs/referencias/regioes-atendimento-site-antigo.json', 'utf8'));
assert.equal(model.markers.length, 228);
assert.equal(model.cities.length, 216);
assert.equal(model.states.length, 9);
assert.equal(new Set(model.markers.map(m => m.id)).size, 228);
for (const marker of model.markers) {
  const original = source.sourceMarkers.find(m => m.id === marker.id);
  assert.equal(marker.lat, original.raw.coordinate.lat);
  assert.equal(marker.lng, original.raw.coordinate.lng);
  assert.equal(marker.municipalityId, original.municipalityId);
  assert.equal(marker.state, original.state);
}
for (const [width, height] of [[273,304], [313,306], [328,319], [343,331.5], [383,365.5], [796,272], [720,468], [960,471], [1216,576]]) {
  for (const state of ['', ...model.states.map(s => s.code)]) {
    const filtered = model.markers.filter(m => !state || m.state === state);
    const camera = model.makeCamera(model.boundsOf(filtered), width, height);
    const nodes = model.clusterMarkers(filtered, camera);
    const ids = nodes.flatMap(node => node.markers.map(m => m.id));
    assert.deepEqual([...ids].sort(), filtered.map(m => m.id).sort(), `Lost records at ${width}px/${state}`);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(nodes.every(n => Number.isFinite(n.x) && Number.isFinite(n.y)));
  }
}
assert.equal(model.searchCities('campinas')[0].name, 'Campinas');
assert.equal(model.searchCities('aguas de lindoia')[0].name, 'Águas de Lindóia');
assert.equal(model.searchCities('monte verde')[0].name, 'Camanducaia');
assert.equal(model.searchCities('boqueirao')[0].name, 'Santos');
assert.equal(model.searchCities('zona sul')[0].name, 'São Paulo');
assert.equal(model.searchCities('Campinas', 'MG').length, 0);
assert.equal(model.searchCities('cidade inexistente').length, 0);
const saoPaulo = model.searchCities('São Paulo').find(city => city.name === 'São Paulo');
const spRecords = saoPaulo.markerIds.map(id => model.markerById.get(id));
const uniqueCities = model.citiesForMarkers(spRecords);
assert.equal(uniqueCities.length, 1, 'Zones must not become duplicate city choices');
assert.equal(uniqueCities[0].id, saoPaulo.id);
assert.equal(model.citiesForMarkers(model.markers).length, 216);
assert.equal(model.citiesForMarkers(model.markers, 'monte verde')[0].name, 'Camanducaia');
const alphabetical = model.citiesForMarkers(model.markers);
assert.ok(alphabetical.every((city, index) => index === 0 || alphabetical[index - 1].name.localeCompare(city.name, 'pt-BR') <= 0));
assert.equal(model.citiesForMarkers(spRecords, 'Campinas').length, 0);
const repeated = model.searchCities('Uberaba')[0];
assert.equal(repeated.markerIds.length, 2);
const duplicates = repeated.markerIds.map(id => model.markerById.get(id));
const coincident = model.clusterMarkers(duplicates, model.makeCamera(model.boundsOf(duplicates), 1152, 560));
assert.equal(coincident.length, 1);
assert.equal(coincident[0].coincident, true);
assert.equal(model.statePaths.length, 27);
assert.ok(model.statePaths.every(s => s.d.startsWith('M') && !s.d.includes('NaN')));
const inquiryFilename = path.resolve('src/utils/coverageInquiry.ts');
const inquiryModule = new Module(inquiryFilename, module);
inquiryModule._compile(ts.transpileModule(fs.readFileSync(inquiryFilename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023 },
}).outputText, inquiryFilename);
const { formatCoverageLocation, inquiryMessage } = inquiryModule.exports;
assert.equal(formatCoverageLocation('Campinas', 'SP'), 'Campinas / SP');
assert.equal(formatCoverageLocation('Camanducaia', 'MG', 'Monte Verde'), 'Monte Verde — Camanducaia / MG');
assert.equal(formatCoverageLocation('Cidade informada pelo cliente'), 'Cidade informada pelo cliente');
assert.equal(inquiryMessage('Mensagem já digitada', ''), 'Mensagem já digitada');
assert.equal(inquiryMessage('Mensagem já digitada', 'Campinas / SP'), 'Cidade/localidade para consulta de atendimento: Campinas / SP\n\nMensagem já digitada');
assert.equal(formatCoverageLocation('a'.repeat(200)).length, 180);
console.log('PASS: dados, clustering, busca, lista de cidades sem duplicação e em ordem alfabética; referências locais e contexto da consulta preservado na mensagem.');
