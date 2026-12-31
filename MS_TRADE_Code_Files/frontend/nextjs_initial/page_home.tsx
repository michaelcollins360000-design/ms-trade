const services = [
  { name: "Crypto Exchange", description: "Explore digital currency exchange services", icon: "₿" },
  { name: "Gift Cards", description: "Gift card service information", icon: "🎁" },
  { name: "Dollar Exchange", description: "NGN and USD exchange information", icon: "💵" },
  { name: "Airtime & Data", description: "Mobile airtime and data services", icon: "📱" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-wider">
          MS <span className="text-blue-400">TRADE</span>
        </h1>
        <button className="rounded-lg bg-blue-600 px-5 py-2">
          Sign In
        </button>
      </nav>

      <section className="px-8 py-20 text-center">
        <p className="text-blue-400 font-semibold">
          WELCOME TO MS TRADE
        </p>

        <h2 className="mt-5 text-4xl md:text-6xl font-bold">
          Your Digital Exchange Platform
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-slate-400">
          A platform designed to bring digital exchange
          services together in one place.
        </p>

        <button className="mt-8 rounded-xl bg-blue-600 px-8 py-4 font-semibold">
          Explore Services
        </button>
      </section>

      <section className="px-8 pb-20">
        <h2 className="mb-8 text-3xl font-bold">
          Our Services
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div
              key={service.name}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="text-4xl">{service.icon}</div>
              <h3 className="mt-5 text-xl font-bold">
                {service.name}
              </h3>
              <p className="mt-3 text-sm text-slate-400">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800 px-8 py-8 text-center text-slate-500">
        © 2026 MS TRADE. All rights reserved.
      </footer>
    </main>
  );
}
