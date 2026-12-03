import {
  Package,
  Users,
  TrendingUp,
  Clock,
} from "lucide-react";

import StatCard from "./StatCard";

export default function Stats() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4 border-y border-slate-200 py-4 sm:grid-cols-4 lg:gap-x-10 lg:gap-y-8 lg:border-0 lg:py-0">

      <StatCard
        icon={<Package size={18} />}
        value="Variedade"
        label="Produtos nacionais e importados"
      />

      <StatCard
        icon={<Users size={18} />}
        value="+500"
        label="Clientes Atendidos"
      />

      <StatCard
        icon={<TrendingUp size={18} />}
        value="+20"
        label="Anos de Mercado"
      />

      <StatCard
        icon={<Clock size={18} />}
        value="24h"
        label="Entrega Rápida"
      />

    </div>
  );
}
