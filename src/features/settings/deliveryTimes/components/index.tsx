import type React from 'react';
import DeliveryTimesListSection from './deliveryTimesLists';

const DeliveryTimesPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <DeliveryTimesListSection />
    </div>
  );
};

export default DeliveryTimesPage;
