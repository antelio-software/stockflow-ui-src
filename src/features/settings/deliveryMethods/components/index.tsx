import type React from 'react';
import DeliveryMethodsListSection from './deliveryMethodsLists';

const DeliveryMethodsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <DeliveryMethodsListSection />
    </div>
  );
};

export default DeliveryMethodsPage;
