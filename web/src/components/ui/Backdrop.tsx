export function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -left-40 -top-40 size-[36rem] rounded-full bg-brand-200/50 blur-[110px]" />
      <div className="absolute -right-48 top-1/3 size-[32rem] rounded-full bg-mint-400/15 blur-[110px]" />
      <div className="absolute bottom-[-12rem] left-1/3 size-[30rem] rounded-full bg-brand-100/60 blur-[110px]" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(rgb(29 29 31 / 0.07) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(to bottom, black, transparent 75%)",
          WebkitMaskImage: "linear-gradient(to bottom, black, transparent 75%)",
        }}
      />
    </div>
  );
}
