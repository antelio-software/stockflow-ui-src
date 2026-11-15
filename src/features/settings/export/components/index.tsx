import type React from 'react';
import ExportListSection from './exportLists';

const ExportSettingsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <ExportListSection />
    </div>
  );
};

export default ExportSettingsPage;
