import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { ArrowLeft, ArrowRight, LocateFixed, Minus, Pause, Play, Plus, Search, X } from "lucide-react";
import Container from "../../components/ui/Container";
import { boundsOf, citiesForMarkers, cityById, clusterMarkers, makeCamera, markerById, markerPoints, markers, searchCities, statePaths, states } from "./mapModel";
import type { Bounds, MapNode, Marker } from "./mapModel";
import { formatCoverageLocation } from "../../utils/coverageInquiry";
import "./regions.css";

const notice = "Localizações registradas no mapa histórico da BELLO Comercial. A cobertura atual e as condições de atendimento estão sujeitas à confirmação.";
const describeNode = (node: MapNode) => {
  if (node.markers.length === 1) return `${node.markers[0].title}, ${node.markers[0].state}. Registro histórico.`;
  const count = new Set(node.markers.map(marker => marker.municipalityId)).size;
  return `${node.markers.length} registros históricos em ${count} ${count === 1 ? "município" : "municípios"}${node.coincident ? ", na mesma posição" : ""}. Selecionar agrupamento.`;
};

export default function Regions({ onConsultLocation }: { onConsultLocation: (location: string) => void }) {
  const [state, setState] = useState("");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selection, setSelection] = useState<string[] | null>(null);
  const [groupSelection, setGroupSelection] = useState<string[] | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [panelSide, setPanelSide] = useState("right");
  const [focusBounds, setFocusBounds] = useState<Bounds | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 1152, height: 560 });
  const [entered, setEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const resultList = useRef<HTMLUListElement>(null);
  const cityList = useRef<HTMLUListElement>(null);
  const cityListScroll = useRef(0);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | SVGElement | null>(null);
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const drag = useRef<{ x: number; y: number; pan: { x: number; y: number }; scale: number } | null>(null);

  const filtered = useMemo(() => markers.filter(marker => !state || marker.state === state), [state]);
  const camera = useMemo(() => makeCamera(focusBounds ?? boundsOf(filtered), size.width, size.height, zoom, pan), [filtered, focusBounds, size, zoom, pan]);
  const nodes = useMemo(() => selection ? [
    ...clusterMarkers(filtered.filter(marker => !selection.includes(marker.id)), camera),
    ...clusterMarkers(filtered.filter(marker => selection.includes(marker.id)), camera),
  ] : clusterMarkers(filtered, camera), [filtered, camera, selection]);
  const activeRecords = useMemo(() => (selection ?? []).map(id => markerById.get(id)!), [selection]);
  const activeCities = [...new Set(activeRecords.map(marker => marker.municipalityId))].map(id => cityById.get(id)!);
  const listedCities = useMemo(() => citiesForMarkers(activeRecords, cityQuery), [activeRecords, cityQuery]);
  const groupCityCount = groupSelection ? new Set(groupSelection.map(id => markerById.get(id)!.municipalityId)).size : 0;
  const choosingCity = activeCities.length > 1;
  const specificLocality = activeRecords.length === 1 && activeRecords[0].kind !== "municipio" ? activeRecords[0] : null;
  const inquiryLocation = activeCities.length === 1 ? formatCoverageLocation(activeCities[0].name, activeCities[0].state, specificLocality?.title) : "";
  const localityChoices = activeCities.length === 1 ? activeCities[0].markerIds.map(id => markerById.get(id)!).filter(record => record.kind !== "municipio") : [];
  const activeIds = new Set(selection ?? []);
  const results = useMemo(() => searchCities(query, state), [query, state]);
  const showResults = searchOpen && query.trim().length > 0;
  const ambient = nodes.filter((_, i) => i % Math.max(1, Math.floor(nodes.length / 4)) === 0).slice(0, 4);
  const ambientIds = new Set(ambient.map(node => node.id));
  const coincident = activeRecords.length > 1 && activeRecords.every(marker => marker.lat === activeRecords[0].lat && marker.lng === activeRecords[0].lng);
  const selectedPoint = activeRecords.length ? markerPoints.get(activeRecords[0].id)! : null;
  const selectedScreen = selectedPoint ? { x: (selectedPoint.x - camera.x) * camera.scale, y: (selectedPoint.y - camera.y) * camera.scale } : null;
  const labelWidth = activeCities.length === 1 ? Math.min(size.width - 32, Math.max(110, activeCities[0].name.length * 7 + 48)) : 0;
  const labelX = selectedScreen ? Math.max(16, Math.min(size.width - labelWidth - 16, selectedScreen.x + 12)) : 0;
  const labelY = selectedScreen ? Math.max(64, Math.min(size.height - 38, selectedScreen.y - 34)) : 0;
  const showSelectedLabel = activeCities.length === 1 && selectedScreen && selectedScreen.x >= 0 && selectedScreen.x <= size.width && selectedScreen.y >= 0 && selectedScreen.y <= size.height;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setSize({ width: Math.max(1, Math.round(entry.contentRect.width)), height: Math.max(1, Math.round(entry.contentRect.height)) }));
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setEntered(true);
    }, { threshold: .12 });
    const onVisibility = () => setPageVisible(!document.hidden);
    resize.observe(element); observer.observe(element);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { resize.disconnect(); observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  useEffect(() => {
    if (!selection) return;
    if (panel.current) panel.current.scrollTop = 0;
    panel.current?.focus({ preventScroll: true });
    if (cityList.current) cityList.current.scrollTop = cityListScroll.current;
    if (window.matchMedia("(max-width: 959px)").matches) panel.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [selection]);

  function select(items: Marker[], trigger: HTMLElement | SVGElement) {
    returnFocus.current = trigger;
    const ids = items.map(marker => marker.id);
    const point = markerPoints.get(items[0].id)!;
    setPanelSide((point.x - camera.x) * camera.scale > size.width * .55 ? "left" : "right");
    setSelection(ids);
    setGroupSelection(new Set(items.map(marker => marker.municipalityId)).size > 1 ? ids : null);
    setCityQuery("");
    cityListScroll.current = 0;
    setSearchOpen(false);
  }

  function clearSelection() {
    setSelection(null);
    setGroupSelection(null); setCityQuery("");
    if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    else search.current?.focus({ preventScroll: true });
    setSearchOpen(false);
  }

  function resetView() {
    setSelection(null); setFocusBounds(null); setZoom(1); setPan({ x: 0, y: 0 }); setFocusedIndex(0);
    setGroupSelection(null); setCityQuery("");
  }

  function chooseCity(city: typeof results[number], trigger: HTMLButtonElement, fromGroup = false) {
    const items = city.markerIds.map(id => markerById.get(id)!);
    if (fromGroup) {
      setSelection(items.map(marker => marker.id));
      setSearchOpen(false);
    } else {
      setFocusBounds(null); setZoom(1); setPan({ x: 0, y: 0 });
      select(items, trigger);
      // Search results disappear; return focus to their persistent input.
      returnFocus.current = search.current;
    }
  }

  function zoomToSelection() {
    setFocusBounds(boundsOf(activeRecords)); setZoom(1); setPan({ x: 0, y: 0 }); setSelection(null); setFocusedIndex(0);
    setGroupSelection(null); setCityQuery("");
    zoomButton.current?.focus({ preventScroll: true });
  }

  function searchAllCities() {
    setState(""); resetView(); setQuery(cityQuery); setSearchOpen(true);
    search.current?.focus({ preventScroll: true });
    search.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function navigateNode(event: KeyboardEvent<SVGGElement>, index: number) {
    let next: number;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % nodes.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + nodes.length) % nodes.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = nodes.length - 1;
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(nodes[index].markers, event.currentTarget); return; }
    else return;
    event.preventDefault(); setFocusedIndex(next); nodeRefs.current.get(nodes[next].id)?.focus();
  }

  function startDrag(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || (event.target as Element).closest("[data-map-point]")) return;
    drag.current = { x: event.clientX, y: event.clientY, pan, scale: camera.scale };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current) return;
    setPan({ x: drag.current.pan.x - (event.clientX - drag.current.x) / drag.current.scale, y: drag.current.pan.y - (event.clientY - drag.current.y) / drag.current.scale });
  }

  function stopDrag(event: PointerEvent<SVGSVGElement>) {
    drag.current = null; setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <section id="regioes" className="bello-regions" aria-labelledby="regions-title" onKeyDown={event => {
      if (event.key === "Escape") {
        if (selection) { event.preventDefault(); clearSelection(); }
        else setSearchOpen(false);
      }
    }}>
      <Container className="max-sm:px-4">
        <div className="regions-heading">
          <p className="regions-eyebrow">Regiões atendidas</p>
          <h2 id="regions-title">Onde a BELLO chega</h2>
          <p>Encontre sua cidade e consulte as condições de atendimento.</p>
        </div>

        <div className="regions-toolbar">
          <div className="regions-search" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
            <label htmlFor="regions-search"><Search size={20} aria-hidden="true" /><span className="sr-only">Buscar município ou localidade</span></label>
            <input ref={search} id="regions-search" type="search" autoComplete="off" placeholder="Buscar município" value={query} aria-controls={showResults ? "regions-results" : undefined} onFocus={() => setSearchOpen(true)} onClick={() => setSearchOpen(true)} onChange={event => { setQuery(event.target.value); setSearchOpen(true); }} onKeyDown={event => {
              if (event.key === "ArrowDown" && query.trim()) { event.preventDefault(); if (showResults) resultList.current?.querySelector("button")?.focus(); else setSearchOpen(true); }
            }} />
            {showResults && <div className="regions-results">
              <p role="status">{results.length ? `${results.length} ${results.length === 1 ? "município encontrado" : "municípios encontrados"}` : "Nenhum registro histórico encontrado."}</p>
              <ul ref={resultList} id="regions-results">{results.slice(0, 12).map(city => <li key={city.id}><button type="button" aria-label={`${city.name}, ${city.state}`} onClick={event => chooseCity(city, event.currentTarget)}><span>{city.name}<small>{city.state}</small></span><ArrowRight size={16} aria-hidden="true" /></button></li>)}</ul>
              {!results.length && <a href="#contato" onClick={() => onConsultLocation(formatCoverageLocation(query, state))}>Consulte nossa equipe sobre sua localidade <ArrowRight size={15} aria-hidden="true" /></a>}
              {results.length > 12 && <p>Digite mais letras para refinar a busca.</p>}
            </div>}
          </div>
          <label className="regions-filter"><span className="sr-only">Filtrar localizações por estado</span><select value={state} onChange={event => { setState(event.target.value); setQuery(""); setSearchOpen(false); resetView(); }}><option value="">Todos os estados</option>{states.map(group => <option key={group.code} value={group.code}>{group.name} ({group.code})</option>)}</select></label>
        </div>

        <p className="regions-guide">Digite o nome da sua cidade ou clique nas luzes para escolher em uma lista.</p>
        <div className={`regions-scene ${entered ? "is-entered" : ""} ${paused || !inView || !pageVisible ? "is-paused" : ""} ${selection ? "has-selection" : ""} ${dragging ? "is-dragging" : ""}`} data-panel-side={panelSide}>
          <div ref={canvas} className="regions-canvas">
            <div className="regions-map-top"><span><i />Localizações históricas</span><button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? "Retomar efeitos do mapa" : "Pausar efeitos do mapa"}>{paused ? <Play size={15} /> : <Pause size={15} />}</button></div>
            <svg className="regions-map" viewBox={`0 0 ${size.width} ${size.height}`} role="group" aria-label="Mapa interativo de localizações históricas da BELLO" aria-describedby="regions-map-help" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
              <defs><radialGradient id="regions-light"><stop offset="0" stopColor="#bfe9ff" stopOpacity=".45" /><stop offset=".2" stopColor="#429fe3" stopOpacity=".2" /><stop offset="1" stopColor="#429fe3" stopOpacity="0" /></radialGradient></defs>
              <g className="regions-camera" style={{ transform: `matrix(${camera.scale},0,0,${camera.scale},${-camera.x * camera.scale},${-camera.y * camera.scale})` }}>
                <g className="regions-geography" aria-hidden="true">{statePaths.map((territory, index) => <path key={territory.id} d={territory.d} pathLength="1" style={{ "--reveal-delay": `${index % 5 * .07}s` } as CSSProperties} />)}</g>
                <g className="regions-state-labels" aria-hidden="true">{statePaths.map(territory => <text key={territory.id} x={territory.label.x} y={territory.label.y} fontSize={11 / camera.scale}>{territory.abbreviation}</text>)}</g>
                <g className="regions-lights" aria-hidden="true">{filtered.map(marker => {
                  const p = markerPoints.get(marker.id)!;
                  return <g key={marker.id}><circle className="regions-light-soft" cx={p.x} cy={p.y} r={5.5 / camera.scale} /><circle className="regions-light-core" cx={p.x} cy={p.y} r={1.6 / camera.scale} /></g>;
                })}</g>
                <g className="regions-flows" aria-hidden="true">{ambient.slice(0, 3).map((node, i) => {
                  const other = ambient[i + 1]; if (!other || Math.hypot(node.x - other.x, node.y - other.y) > camera.width * .65) return null;
                  const d = `M${node.x},${node.y} Q${(node.x + other.x) / 2},${(node.y + other.y) / 2 - camera.height * .05} ${other.x},${other.y}`;
                  return <path key={node.id} d={d} pathLength="1" style={{ "--flow-delay": `${i * 5.7}s` } as CSSProperties} />;
                })}</g>
                <g className="regions-nodes">{nodes.map((node, index) => {
                  const selected = node.markers.some(marker => activeIds.has(marker.id));
                  const grouped = node.markers.length > 1;
                  return <g key={node.id} data-map-point ref={element => { if (element) nodeRefs.current.set(node.id, element); else nodeRefs.current.delete(node.id); }} className={`regions-node ${grouped ? "is-cluster" : ""} ${selected ? "is-selected" : ""} ${ambientIds.has(node.id) ? "is-ambient" : ""}`} style={{ "--pulse-delay": `${-index * 2.3}s`, "--pulse-duration": `${12 + index % 4 * 2}s` } as CSSProperties} role="button" tabIndex={index === Math.min(focusedIndex, nodes.length - 1) ? 0 : -1} aria-label={describeNode(node)} aria-pressed={selected} aria-controls={selection ? "regions-panel" : undefined} onFocus={() => setFocusedIndex(index)} onKeyDown={event => navigateNode(event, index)} onClick={event => select(node.markers, event.currentTarget)}>
                    <title>{describeNode(node)}</title>
                    <circle className="regions-hit" cx={node.x} cy={node.y} r={22 / camera.scale} />
                    <circle className="regions-halo" cx={node.x} cy={node.y} r={30 / camera.scale} fill="url(#regions-light)" />
                    <circle className="regions-selection-ring" cx={node.x} cy={node.y} r={17 / camera.scale} />
                    <circle className="regions-node-core" cx={node.x} cy={node.y} r={(grouped ? 3.8 : 3) / camera.scale} />
                    {grouped && <text className="regions-cluster-count" x={node.x} y={node.y} dy="-1.3em" textAnchor="middle" fontSize={10 / camera.scale} aria-hidden="true">{node.markers.length}</text>}
                  </g>;
                })}</g>
              </g>
              {showSelectedLabel && <g className="regions-selected-label" aria-hidden="true" style={{ transform: `translate(${labelX}px,${labelY}px)` }}><rect width={labelWidth} height="26" rx="6" /><text x="11" y="17">{activeCities[0].name} · {activeCities[0].state}</text></g>}
            </svg>
            <div className="regions-map-controls"><button ref={zoomButton} type="button" aria-label="Aproximar mapa" disabled={zoom >= 32} onClick={() => setZoom(value => Math.min(32, value * 1.7))}><Plus size={20} /></button><button type="button" aria-label="Afastar mapa" disabled={zoom <= .6} onClick={() => setZoom(value => Math.max(.6, value / 1.7))}><Minus size={20} /></button><button type="button" aria-label="Voltar à visão geral do mapa" onClick={resetView}><LocateFixed size={18} /></button></div>
            <span className="regions-map-hint">Clique nas luzes para ver as cidades <span>·</span> Arraste para explorar</span>
          </div>

          {selection && <aside ref={panel} id="regions-panel" className={`regions-panel ${choosingCity ? "regions-panel--group" : ""}`} tabIndex={-1} aria-labelledby="regions-panel-title">
            <div className="regions-panel-top"><span>{choosingCity ? "Localidades nesta área" : "Registro histórico"}</span><button type="button" onClick={clearSelection} aria-label="Fechar informações da localidade"><X size={20} /></button></div>
            {!choosingCity && groupSelection && <button type="button" className="regions-back" onClick={() => setSelection(groupSelection)}><ArrowLeft size={15} aria-hidden="true" />Voltar às {groupCityCount} cidades</button>}
            <h3 id="regions-panel-title">{choosingCity ? "Escolha sua cidade" : activeCities[0].name}</h3>
            {choosingCity ? <>
              <p className="regions-panel-state">Selecione na lista para consultar atendimento.</p>
              <label className="regions-group-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Filtrar cidades deste grupo</span><input type="search" autoComplete="off" placeholder="Digite o nome da cidade" value={cityQuery} onChange={event => { setCityQuery(event.target.value); cityListScroll.current = 0; if (cityList.current) cityList.current.scrollTop = 0; }} /></label>
              <p className="regions-city-count" role="status">{listedCities.length} {listedCities.length === 1 ? "cidade" : "cidades"}</p>
              <ul ref={cityList} className="regions-city-list" aria-label="Cidades deste grupo" onScroll={event => { cityListScroll.current = event.currentTarget.scrollTop; }}>{listedCities.map(city => <li key={city.id}><button type="button" aria-label={`Ver atendimento em ${city.name}, ${city.state}`} onClick={event => chooseCity(city, event.currentTarget, true)}><span>{city.name}<small>{city.state}</small></span><ArrowRight size={16} aria-hidden="true" /></button></li>)}</ul>
              {!listedCities.length && <div className="regions-group-empty"><p>Esta cidade não aparece neste grupo.</p><button type="button" onClick={searchAllCities}>Buscar em todas as localidades <ArrowRight size={15} aria-hidden="true" /></button></div>}
              <button className="regions-drill" type="button" onClick={zoomToSelection}>Explorar esta área no mapa <Plus size={16} aria-hidden="true" /></button>
            </> : <>
              <p className="regions-panel-state">{states.find(s => s.code === activeCities[0].state)!.name}</p>
              {specificLocality && <p className="regions-specific-locality">{specificLocality.title}</p>}
              <p className="regions-panel-description">Localização registrada no mapa histórico da BELLO Comercial. Consulte as condições atuais com nossa equipe.</p>
              <a className="regions-contact" href="#contato" onClick={() => onConsultLocation(inquiryLocation)}>Consultar atendimento <ArrowRight size={20} aria-hidden="true" /></a>
              {localityChoices.length > 0 && <div className="regions-localities"><p>Referências nesta cidade</p>{localityChoices.map(record => <button key={record.id} type="button" aria-pressed={specificLocality?.id === record.id} onClick={() => setSelection([record.id])}>{record.title}<ArrowRight size={14} aria-hidden="true" /></button>)}{specificLocality && <button type="button" onClick={event => chooseCity(activeCities[0], event.currentTarget, true)}>Voltar a {activeCities[0].name}</button>}</div>}
              {activeRecords.length > 1 && coincident && <p className="regions-duplicate-note">{activeRecords.length} registros históricos preservados para esta cidade.</p>}
            </>}
          </aside>}
        </div>
        <p className="regions-notice">{notice}</p>
        <div className="regions-footnote"><span id="regions-map-help">No teclado, use as setas para explorar os pontos, Enter para selecionar e Escape para fechar.</span><span>Base geográfica: IBGE</span></div>
        <p className="sr-only" role="status">{selection ? `${activeRecords.length} ${activeRecords.length === 1 ? "registro selecionado" : "registros selecionados"}. Informações da localidade abertas.` : `${filtered.length} ${filtered.length === 1 ? "registro histórico" : "registros históricos"} no filtro. Nenhuma localidade selecionada.`}</p>
      </Container>
    </section>
  );
}
