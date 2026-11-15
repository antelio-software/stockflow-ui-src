import {
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from '@acme/design-system';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  confirmText: string;
  cancelText: string;
  /** When true, only show the confirm button (e.g. for alert/error dialogs with OK only) */
  singleButton?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  variant?: 'danger' | 'warning' | 'info' | 'neutral';
  iconColor?: string;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText,
  cancelText,
  singleButton = false,
  isLoading = false,
  loadingText,
  variant = 'danger',
  iconColor,
}) => {
  const getIconColor = () => {
    if (iconColor) return iconColor;
    switch (variant) {
      case 'danger':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-green-500';
      case 'neutral':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  const isNeutral = variant === 'neutral';

  const getButtonClass = () => {
    if (isNeutral) return '';
    switch (variant) {
      case 'danger':
        return 'bg-red-500 hover:bg-red-600 text-white';
      case 'warning':
        return 'bg-yellow-500 hover:bg-yellow-600 text-white';
      case 'info':
        return 'bg-green-500 hover:bg-green-600 text-white';
      default:
        return 'bg-gray-500 hover:bg-gray-600 text-white';
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-100 text-center min-h-64 rounded-xl" showCloseButton={true}>
        <div className="flex justify-center mb-4 pt-4">
          <CautionCircleFilledIcon className={`w-12 h-12 ${getIconColor()}`} />
        </div>
        {title ? <DialogTitle>{title}</DialogTitle> : null}
        {message && <p className="text-sm text-gray-600 whitespace-pre-line px-4">{message}</p>}

        <DialogFooter className="mt-4 flex justify-center">
          <div className="flex justify-center w-full gap-4">
            {!singleButton && (
              <Button className="w-1/2" variant="outline" onClick={handleCancel}>
                {cancelText}
              </Button>
            )}
            <Button
              variant={isNeutral ? 'outline' : undefined}
              className={singleButton ? `w-full ${getButtonClass()}` : `w-1/2 ${getButtonClass()}`}
              onClick={singleButton ? handleConfirm : onConfirm}
              disabled={isLoading}
            >
              {isLoading ? loadingText : confirmText}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
