import type React from 'react';
import PaymentMethodsListSection from './paymentMethodsLists';

const PaymentMethodsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <PaymentMethodsListSection />
    </div>
  );
};

export default PaymentMethodsPage;
