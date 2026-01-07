import React from 'react';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface HeaderProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export function Header({ currentView, onViewChange }: HeaderProps) {
  const views = [
    { id: 'DASHBOARD' as View, label: 'ภาพรวม' },
    { id: 'POS' as View, label: 'ขาย' },
    { id: 'STOCK' as View, label: 'สต็อก' },
    { id: 'ORDERS' as View, label: 'ออเดอร์' },
    { id: 'PRODUCTS' as View, label: 'สินค้า' },
  ];

  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold">Opal-POS</h1>
              <p className="text-gray-400 text-xs">Point of Sale v1.0</p>
            </div>
          </div>

          <nav className="flex gap-2">
            {views.map((view) => (
              <button
                key={view.id}
                onClick={() => onViewChange(view.id)}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition ${
                  currentView === view.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                }`}
              >
                {view.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-6 text-sm">
            <div className="text-right">
              <div className="text-gray-400 text-xs">วันที่</div>
              <div className="font-semibold">{time.toLocaleDateString('th-TH')}</div>
            </div>
            <div className="text-right">
              <div className="text-gray-400 text-xs">เวลา</div>
              <div className="font-semibold">{time.toLocaleTimeString('th-TH')}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
