import {
  AddIcon,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';

interface OuterLabelConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const OuterLabelConfirmModal: React.FC<OuterLabelConfirmModalProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md text-center" showCloseButton={true}>
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
            <AddIcon className="w-6 h-6 text-white" />
          </div>
        </div>
        <DialogTitle>{t('arrival.plan:outerLabelConfirm.title')}</DialogTitle>
        <p className="text-sm text-gray-600 mt-2">{t('arrival.plan:outerLabelConfirm.message')}</p>

        <DialogFooter className="mt-6 flex justify-center">
          <div className="flex justify-center w-full gap-4">
            <Button className="w-1/2" variant="outline" onClick={handleCancel}>
              {t('arrival.plan:outerLabelConfirm.cancel')}
            </Button>
            <Button
              className="w-1/2 bg-green-500 hover:bg-green-600 text-white"
              onClick={handleConfirm}
            >
              {t('arrival.plan:outerLabelConfirm.create')}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OuterLabelConfirmModal;
