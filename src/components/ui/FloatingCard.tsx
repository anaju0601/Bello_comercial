export default function FloatingCard() {
  return (
    <div className="absolute right-3 bottom-3 rounded-xl bg-white px-3 py-2 shadow-lg lg:right-6 lg:bottom-6 lg:rounded-2xl lg:px-6 lg:py-4 lg:shadow-xl">
      <div className="flex items-center gap-2.5 lg:gap-3">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-emerald-400 lg:size-3" />

        <div>
          <p className="text-xs text-slate-500">
            Status de Operação
          </p>

          <p className="text-base font-semibold text-slate-900 lg:text-xl">
            Ativo 24/7
          </p>
        </div>
      </div>
    </div>
  );
}
