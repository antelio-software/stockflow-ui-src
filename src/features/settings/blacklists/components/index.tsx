import type React from 'react';
import BlacklistsSection from './BlacklistsSection';

const BlacklistsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <BlacklistsSection />
    </div>
  );
};

export default BlacklistsPage;
