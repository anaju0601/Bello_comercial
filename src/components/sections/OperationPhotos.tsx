import { operationPhotos } from "../../data/operationPhotos";
import "./OperationPhotos.css";

export default function OperationPhotos() {
  return <div className="operation-photos" role="group" aria-label="Estrutura e operação da BELLO Comercial">
    {operationPhotos.map(photo => <figure key={photo.id} className={`operation-photos__item operation-photos__item--${photo.id}`}>
      <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" width={photo.width} height={photo.height} style={{ objectPosition: photo.position }} />
    </figure>)}
  </div>;
}
