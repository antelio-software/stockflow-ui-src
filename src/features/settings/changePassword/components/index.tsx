import {
  Button,
  NavigateDownwardIcon,
  NavigateUpwardIcon,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { ChangePasswordFormProps } from '../form';
import { ChangePasswordFormFields } from './ChangePasswordForm';

const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({ formId }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const target = contentRef.current;
    if (!target) return;

    const measure = () => setContentHeight(target.scrollHeight);
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(target);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="flex flex-col gap-4 min-h-120">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">
          <span className="inline-flex items-center gap-1">
            {t('setting.change-password:title')}
            <HintTooltipAuto i18nKey="setting.change-password:title" />
          </span>
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
          onClick={() => setIsCollapsed((prev) => !prev)}
          className="h-10 w-10 text-gray-500"
        >
          {isCollapsed ? <NavigateDownwardIcon /> : <NavigateUpwardIcon />}
        </Button>
      </div>

      <div
        className="transition-[max-height,opacity] duration-300 ease-in-out"
        style={{
          maxHeight: isCollapsed ? 0 : contentHeight || 'none',
          opacity: isCollapsed ? 0 : 1,
          overflow: isCollapsed ? 'hidden' : 'visible',
        }}
        aria-hidden={isCollapsed}
      >
        <div ref={contentRef}>
          <ChangePasswordFormFields formId={formId} />
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordForm;
export { ChangePasswordForm };
