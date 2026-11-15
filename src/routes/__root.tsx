import { Outlet } from '@tanstack/react-router';
import EnvironmentBanner from '../shared/layout/components/EnvironmentBanner';

export default function Root() {
  return (
    <main>
      <EnvironmentBanner />
      <Outlet />
    </main>
  );
}
