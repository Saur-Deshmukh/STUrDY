import { Outlet } from 'react-router';
import { PencilNavbar } from './PencilNavbar';
import { StickyNoteWidget } from './StickyNoteWidget';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background">
      <PencilNavbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <StickyNoteWidget />
    </div>
  );
}
