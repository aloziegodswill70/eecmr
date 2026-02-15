import "./globals.css";

export const metadata = {
  title: "Electronic Eye Clinic Medical Record",
  description: "EECMR — Offline-ready Eye Clinic EMR (Online First)",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* App Shell */}
        <div className="min-h-screen">
          {/* Top Brand Bar */}
          <header className="sticky top-0 z-50 border-b border-clinicBorder bg-clinicBg/80 backdrop-blur">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-clinicRed flex items-center justify-center font-bold">
                  E
                </div>
                <div>
                  <p className="font-semibold leading-tight">
                    Electronic Eye Clinic Medical Record
                  </p>
                  <p className="text-xs text-clinicMuted leading-tight">
                    Doctor’s Desk (Online First • Offline Ready)
                  </p>
                </div>
              </div>

              {/* Right Actions (placeholder for later) */}
              <div className="flex items-center gap-2">
                <button className="btn-ghost">Help</button>
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="max-w-7xl mx-auto px-6 py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
