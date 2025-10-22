import { ReactNode, useMemo, useState } from 'react';
import { PanelMenu } from 'primereact/panelmenu';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';

export type SidebarItem = {
  label: string;
  icon?: string;
  key: string;
};

export function SidebarLayout({
  items,
  activeKey,
  onChange,
  children,
  title = 'Speak Admin',
  onLogout,
}: {
  items: SidebarItem[];
  activeKey: string;
  onChange: (key: string) => void;
  children: ReactNode;
  title?: string;
  onLogout?: () => void;
}) {
  const [visible, setVisible] = useState(false);

  const model = useMemo(
    () =>
      items.map((it) => ({
        label: it.label,
        icon: it.icon,
        className: it.key === activeKey ? 'p-highlight' : undefined,
        command: () => onChange(it.key),
      })),
    [items, onChange, activeKey]
  );

  return (
    <div className="min-h-screen flex bg-surface-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 border-r surface-border bg-surface-0 p-4 gap-4">
        <div className="text-xl font-semibold text-primary-700">{title}</div>
        <PanelMenu model={model} className="w-full" />
        {onLogout && (
          <div className="mt-auto">
            <Button icon="pi pi-sign-out" label="Cerrar sesión" className="w-full" onClick={onLogout} severity="secondary" outlined />
          </div>
        )}
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between p-3 border-b bg-surface-0">
        <div className="text-lg font-semibold text-primary-700">{title}</div>
        <Button icon="pi pi-bars" text rounded onClick={() => setVisible(true)} aria-label="menu" />
      </div>

      {/* Mobile sidebar */}
      <Sidebar visible={visible} onHide={() => setVisible(false)} className="w-20rem">
        <div className="p-3">
          <PanelMenu
            model={model}
            className="w-full"
          />
          {onLogout && (
            <div className="mt-4">
              <Button icon="pi pi-sign-out" label="Cerrar sesión" className="w-full" onClick={() => { setVisible(false); onLogout(); }} severity="secondary" outlined />
            </div>
          )}
        </div>
      </Sidebar>

      {/* Main content */}
      <main className="flex-1 min-h-screen md:ml-0 p-4 md:p-6 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
