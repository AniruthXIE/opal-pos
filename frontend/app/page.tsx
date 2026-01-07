'use client';

import { useState } from 'react';
import { DashboardView } from '../components/views/DashboardView';
import { POSView } from '../components/views/POSView';
import { StockView } from '../components/views/StockView';
import { OrdersView } from '../components/views/OrdersView';
import { ProductsView } from '../components/views/ProductsView';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

export default function HomePage() {
  const [view, setView] = useState<View>('DASHBOARD');

  return (
    <>
      {view === 'DASHBOARD' && <DashboardView currentView={view} onViewChange={setView} />}
      {view === 'POS' && <POSView currentView={view} onViewChange={setView} />}
      {view === 'STOCK' && <StockView currentView={view} onViewChange={setView} />}
      {view === 'ORDERS' && <OrdersView currentView={view} onViewChange={setView} />}
      {view === 'PRODUCTS' && <ProductsView currentView={view} onViewChange={setView} />}
    </>
  );
}
