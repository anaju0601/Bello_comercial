import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Pause, Play, RotateCcw, X } from "lucide-react";
import Container from "../../src/components/ui/Container";
import geography from "./geography.json";
import "./regions.css";

const regions = geography.regions;
// Decorative positions are fixed within the actual polygons. They are not
// cities, clients, facilities, routes or live operational measurements.
const lights = [
  [205,245,0],[247,274,0],[292,238,0],[320,296,0],[274,324,0],
  [395,166,1],[438,197,1],[480,173,1],[454,241,1],[514,215,1],
  [550,303,2],[598,327,2],[635,289,2],[564,370,2],[654,351,2],
  [666,408,3],[711,438,3],[746,403,3],[686,471,3],[761,458,3],
];

export default function RegionsPreview() {
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [entered, setEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [replay, setReplay] = useState(0);
  const [consulted, setConsulted] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLButtonElement | SVGGElement | null>(null);
  const active = regions.find(({ id }) => id === selected);

  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setEntered(true);
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selected) return;
    panel.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1199px)").matches) {
      panel.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
    }
  }, [selected]);

  function select(id: string, trigger: HTMLButtonElement | SVGGElement) {
    returnFocus.current = trigger;
    setSelected(id);
    setConsulted(false);
  }

  function close() {
    setSelected(null);
    setConsulted(false);
    returnFocus.current?.focus({ preventScroll: true });
  }

  return (
    <div className="regions-preview">
      <header className="rv-preview-bar">
        <Container>
          <a className="rv-brand" href="/" aria-label="Voltar ao site da Bello Comercial">
            <img src="/images/bello-logo.png" alt="Bello Comercial" width="64" height="60" />
          </a>
          <span className="rv-preview-label"><span />Estudo visual · desenvolvimento</span>
          <a className="rv-site-link" href="/">Ver site atual <ArrowUpRight size={15} aria-hidden="true" /></a>
        </Container>
      </header>

      <main>
        <Container>
          <div className="rv-context"><span>Estrutura</span><ArrowDown size={14} aria-hidden="true" /><span>Prévia da nova seção</span></div>
          <section className="rv-section" aria-labelledby="rv-title" onKeyDown={(event) => {
            if (event.key === "Escape" && selected) { event.preventDefault(); close(); }
          }}>
            <div className="rv-heading">
              <span className="rv-eyebrow">Presença que conecta</span>
              <h1 id="rv-title">Regiões atendidas</h1>
              <p>Explore o território e selecione uma região para conhecer o atendimento.</p>
            </div>

            <div ref={scene} className={`rv-scene ${entered ? "is-entered" : ""} ${selected ? "has-selection" : ""} ${paused || !inView ? "is-paused" : ""}`}>
              <div className="rv-scene-top">
                <span className="rv-demo-tag">Cobertura fictícia · somente demonstração</span>
                <div className="rv-controls">
                  <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Retomar efeitos luminosos" : "Pausar efeitos luminosos"} aria-pressed={paused} title={paused ? "Retomar efeitos" : "Pausar efeitos"}>
                    {paused ? <Play size={15} /> : <Pause size={15} />}<span>{paused ? "Retomar" : "Pausar"}</span>
                  </button>
                  <button type="button" onClick={() => setReplay(replay + 1)} aria-label="Rever revelação do mapa" title="Rever entrada"><RotateCcw size={15} /></button>
                </div>
              </div>

              <div className="rv-cartography">
                <svg key={replay} className="rv-map" viewBox="0 0 1000 620" role="group" aria-label="Mapa demonstrativo sobre a geometria de São Paulo. As quatro áreas são fictícias e não representam a cobertura da Bello.">
                  <defs>
                    <radialGradient id="rv-fill"><stop offset="0" stopColor="#1781cd" stopOpacity=".28" /><stop offset="1" stopColor="#005caa" stopOpacity=".05" /></radialGradient>
                    <radialGradient id="rv-dot"><stop offset="0" stopColor="#e4f4ff" stopOpacity=".55" /><stop offset=".22" stopColor="#71b9ef" stopOpacity=".22" /><stop offset="1" stopColor="#71b9ef" stopOpacity="0" /></radialGradient>
                    <filter id="rv-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" /></filter>
                    {regions.map((region) => <clipPath id={`clip-${region.id}`} key={region.id}><path d={region.d} /></clipPath>)}
                  </defs>

                  <g className="rv-land">
                    {regions.map((region, index) => (
                      <g key={region.id} className={`rv-region ${selected === region.id ? "is-selected" : ""}`}
                        style={{ "--order": index, "--breath": `${13 + index * 2.7}s`, "--phase": `${-index * 3.1}s` } as CSSProperties}
                        tabIndex={0} role="button" aria-label={`Selecionar ${region.name}, fictícia`} aria-pressed={selected === region.id} aria-controls="rv-region-panel"
                        onClick={(event) => select(region.id, event.currentTarget)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(region.id, event.currentTarget); }
                        }}>
                        <path className="rv-territory" d={region.d} />
                        <path className="rv-boundary-glow" d={region.d} aria-hidden="true" />
                        <path className="rv-boundary" d={region.d} pathLength="1" aria-hidden="true" />
                        <path className="rv-contour-flow" d={region.d} pathLength="1" aria-hidden="true" />
                        <g clipPath={`url(#clip-${region.id})`} aria-hidden="true" className="rv-light-field">
                          {lights.filter((point) => point[2] === index).map(([x,y], n) => (
                            <g key={n} style={{ "--point-delay": `${index * .19 + n * .16}s`, "--twinkle": `${7 + index + n * 1.8}s`, "--point-phase": `${-n * 1.7 - index}s` } as CSSProperties}>
                              <circle className="rv-dot-halo" cx={x} cy={y} r={14 + n * 1.5} fill="url(#rv-dot)" />
                              <circle className="rv-dot" cx={x} cy={y} r={n % 2 ? 1.5 : 2.2} />
                            </g>
                          ))}
                          <path className="rv-connection" d={`M${region.center[0]-25},${region.center[1]+15} Q${region.center[0]+10},${region.center[1]-22} ${region.center[0]+55},${region.center[1]+35}`} pathLength="1" />
                          <path className="rv-connection-flow" d={`M${region.center[0]-25},${region.center[1]+15} Q${region.center[0]+10},${region.center[1]-22} ${region.center[0]+55},${region.center[1]+35}`} pathLength="1" />
                        </g>
                      </g>
                    ))}
                    <g className="rv-map-labels" aria-hidden="true">
                      {regions.map((r,i) => <g key={r.id} transform={`translate(${r.center[0]},${r.center[1]})`}><circle r="13" /><text textAnchor="middle" dy="4">{String.fromCharCode(65+i)}</text></g>)}
                    </g>
                  </g>
                  <text className="rv-geography-label" x="78" y="560" aria-hidden="true">BASE GEOGRÁFICA · SÃO PAULO</text>
                </svg>

                <div className="rv-map-caption" aria-hidden="true"><span />Território em movimento<span className="rv-caption-rule" /></div>
              </div>

              <aside ref={panel} id="rv-region-panel" className={`rv-panel ${active ? "is-open" : ""}`} aria-labelledby="rv-panel-title" hidden={!active} tabIndex={-1}>
                {active && <>
                  <div className="rv-panel-top"><span><MapPin size={14} aria-hidden="true" /> Região selecionada</span><button type="button" onClick={close} aria-label="Fechar informações da região"><X size={18} /></button></div>
                  <h2 id="rv-panel-title">{active.name}</h2>
                  <p className="rv-panel-intro">Uma prévia de como a cobertura será apresentada.</p>
                  <dl><dt>Cidades atendidas</dt><dd>A confirmar com a equipe Bello</dd><dt>Cobertura e modalidade</dt><dd>Dados oficiais ainda não configurados</dd></dl>
                  <button type="button" className="rv-consult" onClick={() => setConsulted(true)}>Consultar atendimento <ArrowRight size={16} aria-hidden="true" /></button>
                  <p className="rv-panel-note" role="status">{consulted ? "Na versão final, esta ação levará a região ao formulário. Nenhuma solicitação foi enviada." : "Área fictícia para avaliação visual. Não representa atendimento disponível."}</p>
                </>}
              </aside>

              <div className="rv-scene-bottom"><span>Selecione uma área no mapa ou na lista</span><span>Geometria IBGE · agrupamentos de demonstração</span></div>
            </div>

            <div className="rv-region-list" role="group" aria-label="Selecionar uma área demonstrativa">
              {regions.map((region,i) => <button key={region.id} type="button" aria-pressed={selected === region.id} aria-controls="rv-region-panel" onClick={(event) => select(region.id,event.currentTarget)}><span className="rv-letter">{String.fromCharCode(65+i)}</span>{region.name}<ArrowUpRight size={14} aria-hidden="true" /></button>)}
            </div>
            <p className="rv-status" role="status">{active ? `${active.name} selecionada. Informações disponíveis no painel da região.` : "Nenhuma região selecionada."}</p>
            <p className="rv-disclaimer">Estudo de composição e movimento. Os agrupamentos, pontos e conexões são ilustrativos. Não representam cidades atendidas, rotas, clientes ou atividade em tempo real.</p>
          </section>
          <div className="rv-context rv-context-end"><span>Continuidade da página</span><ArrowDown size={14} aria-hidden="true" /><span>Processo Comercial</span></div>
        </Container>
      </main>
    </div>
  );
}
