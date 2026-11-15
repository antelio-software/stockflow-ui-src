import type React from 'react';
import DeliveriesListSection from './deliveriesLists';

const DeliveriesPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <DeliveriesListSection />
    </div>
  );
};

export default DeliveriesPage;
