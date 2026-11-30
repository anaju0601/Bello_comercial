import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { ArrowDown, ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronRight, LocateFixed, Minus, Pause, Play, Plus, RotateCcw, Search, X } from "lucide-react";
import Container from "../../src/components/ui/Container";
import { boundsOf, clusterMarkers, historicalData, makeCamera, markerById, markerPoints, markers, municipalities, statePaths } from "./mapModel";
import type { Bounds, HistoricalMarker, MapNode } from "./mapModel";
import "./history.css";

const notice = "Localizações registradas no mapa histórico da Bello Comercial. A cobertura atual e as condições de atendimento estão sujeitas à confirmação.";
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const describeNode = (node: MapNode) => {
  const cities = [...new Set(node.markers.map(m => m.municipalityId))];
  return node.markers.length === 1
    ? `${node.markers[0].raw.title.trim()}, ${node.markers[0].state}. Registro histórico.`
    : `${node.markers.length} registros históricos, ${cities.length} ${cities.length === 1 ? "município" : "municípios"}, ${[...new Set(node.markers.map(m => m.state))].join(", ")}${node.coincident ? ", mesma posição" : ", agrupamento visual"}.`;
};

export default function HistoricalRegions() {
  const [state, setState] = useState("");
  const [selection, setSelection] = useState<string[] | null>(null);
  const [focusBounds, setFocusBounds] = useState<Bounds | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 1100, height: 620 });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [replay, setReplay] = useState(0);
  const [query, setQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | SVGElement | null>(null);
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const filtered = useMemo(() => markers.filter(marker => !state || marker.state === state), [state]);
  const camera = useMemo(() => makeCamera(focusBounds ?? boundsOf(filtered), size.width, size.height, zoom, pan), [filtered, focusBounds, size, zoom, pan]);
  const nodes = useMemo(() => clusterMarkers(filtered, camera), [filtered, camera]);
  const activeRecords = useMemo(() => (selection ?? []).map(id => markerById.get(id)!), [selection]);
  const activeCities = [...new Set(activeRecords.map(marker => marker.municipalityId))].map(id => municipalities.get(id)!);
  const filteredCityIds = new Set(filtered.map(marker => marker.municipalityId));
  const searchResults = historicalData.municipalities.filter(city => filteredCityIds.has(city.id) && normalize(`${city.name} ${city.state} ${city.localityReferences.map(locality => locality.name).join(" ")}`).includes(normalize(query.trim())));
  const activeIds = new Set(selection ?? []);
  const ambientNodes = new Set(nodes.filter((_, i) => i % Math.max(1, Math.floor(nodes.length / 4)) === 0).slice(0, 4).map(node => node.id));
  const flowNodes = nodes.filter(node => ambientNodes.has(node.id));
  const coincident = activeRecords.length > 1 && activeRecords.every(marker => JSON.stringify(marker.raw.coordinate) === JSON.stringify(activeRecords[0].raw.coordinate));
  const visibleCount = nodes.reduce((count, node) => count + node.markers.length, 0);
  const selectedScreenX = activeRecords.length ? (activeRecords.reduce((sum, marker) => sum + markerPoints.get(marker.id)!.x, 0) / activeRecords.length - camera.x) * camera.scale : 0;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) }));
    const intersection = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setEntered(true);
    }, { threshold: .12 });
    resize.observe(element);
    intersection.observe(element);
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => { resize.disconnect(); intersection.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  useEffect(() => {
    if (!selection) return;
    panel.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1199px)").matches) panel.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [selection]);

  function select(items: HistoricalMarker[], trigger: HTMLElement | SVGElement) {
    returnFocus.current = trigger;
    setSelection(items.map(marker => marker.id));
  }

  function clearSelection() {
    setSelection(null);
    if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    else zoomButton.current?.focus({ preventScroll: true });
  }

  function resetView() {
    setSelection(null); setFocusBounds(null); setZoom(1); setPan({ x: 0, y: 0 }); setFocusedIndex(0);
  }

  function changeState(value: string) {
    setState(value); resetView();
  }

  function zoomToSelection() {
    setFocusBounds(boundsOf(activeRecords)); setZoom(1); setPan({ x: 0, y: 0 }); setSelection(null); setFocusedIndex(0);
    zoomButton.current?.focus({ preventScroll: true });
    canvas.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }

  function moveNodeFocus(event: KeyboardEvent<SVGGElement>, index: number) {
    let next: number;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % nodes.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + nodes.length) % nodes.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = nodes.length - 1;
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(nodes[index].markers, event.currentTarget); return; }
    else return;
    event.preventDefault(); setFocusedIndex(next); nodeRefs.current.get(nodes[next].id)?.focus();
  }

  return (
    <div className="rh-preview">
      <header className="rh-header"><Container>
        <a href="/" aria-label="Ver site atual da Bello"><img src="/images/bello-logo.png" alt="Bello Comercial" width="64" height="60" /></a>
        <span className="rh-dev"><i />Estudo visual · dados históricos</span>
        <a className="rh-compare" href="/prototypes/regions/">Comparar com a prévia original <ArrowUpRight size={14} aria-hidden="true" /></a>
      </Container></header>
      <main><Container>
        <div className="rh-context"><span>Estrutura</span><ArrowDown size={13} aria-hidden="true" /><span>Prévia isolada · Regiões Vivas</span></div>
        <section className="rh-section" aria-labelledby="rh-title" onKeyDown={event => { if (event.key === "Escape" && selection) { event.preventDefault(); clearSelection(); } }}>
          <div className="rh-heading"><span>Regiões vivas</span><h1 id="rh-title">Conexões pelo território</h1><p>Explore as localizações que fazem parte do mapa histórico da Bello Comercial.</p></div>
          <div className="rh-toolbar">
            <div className="rh-summary"><strong>228</strong><span>registros históricos</span><i /><span><strong>216</strong> municípios · <strong>9</strong> estados</span></div>
            <label className="rh-filter">Filtrar registros por estado<select value={state} onChange={event => changeState(event.target.value)}><option value="">Todos os estados</option>{historicalData.referenceStateIndex.map(group => <option key={group.state} value={group.state}>{group.name} · {group.markerCount} registros</option>)}</select></label>
          </div>

          <div data-panel-side={selectedScreenX > size.width * .58 ? "left" : "right"} className={`rh-scene ${entered ? "is-entered" : ""} ${paused || !inView || !pageVisible ? "is-paused" : ""} ${selection ? "has-selection" : ""}`}>
            <div className="rh-scene-top"><span className="rh-history-tag"><span />Mapa histórico · prévia de desenvolvimento</span><div className="rh-effects">
              <button type="button" aria-label={paused ? "Retomar efeitos luminosos" : "Pausar efeitos luminosos"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />}<span>{paused ? "Retomar" : "Pausar"}</span></button>
              <button type="button" aria-label="Rever revelação do mapa" onClick={() => { setReplay(replay + 1); setPaused(false); }}><RotateCcw size={14} /></button>
            </div></div>

            <div className="rh-map-layout">
              <div ref={canvas} className="rh-canvas">
                <svg key={replay} className="rh-map" viewBox={`0 0 ${size.width} ${size.height}`} role="group" aria-label="Localizações registradas no mapa histórico. Os números são quantidades de registros agrupados, não áreas atendidas." aria-describedby="rh-map-instructions">
                  <defs><radialGradient id="rh-light"><stop offset="0" stopColor="#d2edff" stopOpacity=".27" /><stop offset=".2" stopColor="#68b9f3" stopOpacity=".13" /><stop offset="1" stopColor="#68b9f3" stopOpacity="0" /></radialGradient></defs>
                  <g className="rh-camera" style={{ transform: `matrix(${camera.scale},0,0,${camera.scale},${-camera.x * camera.scale},${-camera.y * camera.scale})` }}>
                    <g className="rh-geography" aria-hidden="true">{statePaths.map((territory, index) => <path key={territory.id} d={territory.d} pathLength="1" style={{ "--draw-delay": `${index % 5 * .08}s` } as CSSProperties} />)}</g>
                    <g className="rh-state-labels" aria-hidden="true">{statePaths.filter(territory => territory.label.x >= camera.x && territory.label.x <= camera.x + camera.width && territory.label.y >= camera.y && territory.label.y <= camera.y + camera.height).map(territory => <text key={territory.id} x={territory.label.x} y={territory.label.y} fontSize={10 / camera.scale}>{territory.abbreviation}</text>)}</g>
                    <g className="rh-links" aria-hidden="true">{flowNodes.slice(0, 3).map((node, i) => {
                      const other = flowNodes[i + 1]; if (!other || Math.hypot(node.x - other.x, node.y - other.y) > camera.width * .65) return null;
                      const d = `M${node.x},${node.y} Q${(node.x + other.x) / 2},${(node.y + other.y) / 2 - Math.min(35, camera.height * .08)} ${other.x},${other.y}`;
                      return <g key={node.id} style={{ "--flow-delay": `${i * 4.1}s` } as CSSProperties}><path className="rh-link-base" d={d} /><path className="rh-link-flow" d={d} pathLength="1" /></g>;
                    })}</g>
                    <g className="rh-nodes">{nodes.map((node, index) => {
                      const isSelected = node.markers.some(marker => activeIds.has(marker.id));
                      const grouped = node.markers.length > 1;
                      const r = (grouped ? 12 + Math.min(6, Math.log2(node.markers.length)) : 3.2) / camera.scale;
                      const label = describeNode(node);
                      return <g key={node.id} ref={element => { if (element) nodeRefs.current.set(node.id, element); else nodeRefs.current.delete(node.id); }}
                        className={`rh-node ${grouped ? "is-cluster" : "is-point"} ${isSelected ? "is-selected" : ""} ${ambientNodes.has(node.id) ? "is-ambient" : ""}`}
                        style={{ "--node-delay": `${index % 9 * .045}s`, "--ambient-delay": `${-index * 1.7}s`, "--ambient-duration": `${11 + index % 4 * 2.1}s` } as CSSProperties}
                        role="button" tabIndex={index === Math.min(focusedIndex, nodes.length - 1) ? 0 : -1} aria-label={label} aria-pressed={isSelected} aria-controls="rh-panel"
                        onFocus={() => setFocusedIndex(index)} onKeyDown={event => moveNodeFocus(event, index)} onClick={event => select(node.markers, event.currentTarget)}>
                        <title>{label}</title>
                        <circle className="rh-hit" cx={node.x} cy={node.y} r={22 / camera.scale} />
                        <circle className="rh-halo" cx={node.x} cy={node.y} r={(grouped ? 36 : 20) / camera.scale} fill="url(#rh-light)" />
                        <circle className="rh-selection-ring" cx={node.x} cy={node.y} r={(grouped ? 23 : 13) / camera.scale} />
                        <circle className="rh-dot" cx={node.x} cy={node.y} r={r} />
                        {grouped && <text x={node.x} y={node.y} dy=".35em" textAnchor="middle" fontSize={10 / camera.scale} aria-hidden="true">{node.markers.length}</text>}
                        {!grouped && camera.width < 160 && <text className="rh-point-name" x={node.x + 9 / camera.scale} y={node.y + 3 / camera.scale} fontSize={10 / camera.scale} aria-hidden="true">{node.markers[0].raw.title.trim()}</text>}
                      </g>;
                    })}</g>
                  </g>
                </svg>
                <div className="rh-zoom-controls"><button ref={zoomButton} type="button" onClick={() => setZoom(Math.min(64, zoom * 2))} disabled={zoom >= 64} aria-label="Aproximar mapa"><Plus size={18} /></button><button type="button" onClick={() => setZoom(Math.max(.5, zoom / 2))} disabled={zoom <= .5} aria-label="Afastar mapa"><Minus size={18} /></button><button type="button" onClick={resetView} aria-label="Limpar seleção e voltar à visão geral"><LocateFixed size={17} /></button></div>
                <div className="rh-pan-controls" role="group" aria-label="Mover enquadramento"><button type="button" aria-label="Mover mapa para oeste" onClick={() => setPan({ x: pan.x - camera.width * .3, y: pan.y })}><ArrowLeft size={14} /></button><button type="button" aria-label="Mover mapa para norte" onClick={() => setPan({ x: pan.x, y: pan.y - camera.height * .3 })}><ArrowUp size={14} /></button><button type="button" aria-label="Mover mapa para sul" onClick={() => setPan({ x: pan.x, y: pan.y + camera.height * .3 })}><ArrowDown size={14} /></button><button type="button" aria-label="Mover mapa para leste" onClick={() => setPan({ x: pan.x + camera.width * .3, y: pan.y })}><ArrowRight size={14} /></button></div>
                <span className="rh-map-key"><i />Localização histórica <span className="rh-count-symbol">n</span>Agrupamento visual</span>
              </div>

              <aside ref={panel} id="rh-panel" className="rh-panel" hidden={!selection} tabIndex={-1} aria-labelledby="rh-panel-title">
                {selection && <>
                  <div className="rh-panel-top"><span><i />Registro histórico</span><button type="button" onClick={clearSelection} aria-label="Limpar seleção"><X size={17} /></button></div>
                  <h2 id="rh-panel-title">{activeCities.length === 1 ? activeCities[0].name : `${activeCities.length} municípios`}</h2>
                  <p className="rh-panel-state">{[...new Set(activeRecords.map(record => record.state))].join(" · ")}<span />{activeRecords.length} {activeRecords.length === 1 ? "registro no mapa antigo" : "registros no mapa antigo"}</p>
                  <p className="rh-panel-intro">Localização encontrada no mapa histórico da Bello. Atendimento atual sujeito à confirmação.</p>
                  {activeRecords.length > 1 && !coincident && <button className="rh-drill" type="button" onClick={zoomToSelection}>Aproximar estes registros <Plus size={15} aria-hidden="true" /></button>}
                  {coincident && <p className="rh-duplicate"><Check size={14} aria-hidden="true" />Registros distintos preservados na mesma coordenada.</p>}
                  <div className="rh-records" aria-label="Registros originais selecionados">{activeRecords.map(record => {
                    const city = municipalities.get(record.municipalityId)!;
                    const locality = city.localityReferences.find(item => item.sourceMarkerId === record.id);
                    return <article key={record.id}><div className="rh-record-heading"><strong>{record.raw.title.trim()}</strong><span>{record.state} · #{record.sourceIndex}</span></div>
                      {record.kind !== "municipio" && <p className="rh-locality">Referência submunicipal · {city.name}</p>}
                      <p>{record.raw.address}</p>{locality && <p className="rh-locality-note">{locality.note}</p>}
                      <details><summary>Coordenadas originais</summary><code>{record.raw.coordinate.lat}, {record.raw.coordinate.lng}</code></details>
                    </article>;
                  })}</div>
                  <a className="rh-source" href="https://www.bellocomercialsp.com.br/regico-de-entrega" target="_blank" rel="noreferrer">Consultar fonte histórica <ArrowUpRight size={13} aria-hidden="true" /></a>
                </>}
              </aside>
            </div>
            <div className="rh-scene-footer"><span>{visibleCount} de {filtered.length} registros no enquadramento</span><span>Base IBGE · divisas geográficas, sem áreas de cobertura</span></div>
          </div>

          <p className="rh-notice">{notice}</p>
          <p id="rh-map-instructions" className="rh-instructions">Aproxime para separar os pontos. No teclado, use Tab para entrar no mapa, setas para percorrer os pontos e Enter para selecionar. Escape limpa a seleção.</p>
          <details className="rh-directory"><summary><span>Explorar registros por município</span><span>{filteredCityIds.size} municípios <ChevronRight size={15} aria-hidden="true" /></span></summary>
            <label className="rh-search"><Search size={16} aria-hidden="true" /><span className="rh-sr-only">Buscar município ou localidade</span><input type="search" placeholder="Buscar município ou localidade" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <p className="rh-results-status" role="status">{searchResults.length} {searchResults.length === 1 ? "município encontrado" : "municípios encontrados"}</p>
            <ul>{searchResults.map(city => <li key={city.id}><button type="button" onClick={event => {
              const items = city.sourceMarkerIds.map(id => markerById.get(id)!); setFocusBounds(boundsOf(items)); setZoom(1); setPan({ x: 0, y: 0 }); select(items, event.currentTarget);
            }}><span>{city.name}<small>{city.state}</small></span><span>{city.sourceMarkerIds.length} {city.sourceMarkerIds.length === 1 ? "registro" : "registros"}<ArrowUpRight size={12} aria-hidden="true" /></span></button></li>)}</ul>
            {searchResults.length === 0 && <p className="rh-no-results">Nenhum registro encontrado para esta busca e filtro.</p>}
          </details>
          <div className="rh-credits"><span>Contagens representam registros, incluindo duplicidades e referências submunicipais.</span><span>Fluxos decorativos · não representam rotas ou atividade em tempo real</span></div>
          <p className="rh-sr-only" role="status">{selection ? `${activeRecords.length} registros selecionados. Informações no painel.` : `${filtered.length} registros históricos no filtro. ${visibleCount} no enquadramento. Nenhuma seleção.`}</p>
        </section>
        <div className="rh-context rh-context-end"><span>Continuidade da página</span><ArrowDownLeft size={13} aria-hidden="true" /><span>Processo Comercial</span></div>
      </Container></main>
    </div>
  );
}
