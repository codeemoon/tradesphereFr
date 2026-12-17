export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="relative mb-5 sm:mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#115E59] px-5 sm:px-7 py-5 sm:py-6 shadow-sm">
      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      {/* Decorative shapes */}
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/[0.04]" />
      <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-[#115E59]/40" />
      <div className="absolute right-24 bottom-2 h-16 w-16 rounded-xl rotate-12 border border-white/10 hidden sm:block" />

      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-xs text-teal-100/80">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
