import {
  Button,
  ClipboardUnknownIcon,
  CloseIcon,
  ExternalOutIcon,
  TalksIcon,
} from '@acme/design-system';
import { t } from 'i18next';
import React from 'react';
import {
  COLUMN_URL,
  CUSTOMER_PORTAL_URL,
  FAQ_URL,
  HELP_CENTER_URL,
  SIDEBAR_Z_INDEX,
  UPDATE_INFO_URL,
} from '../../constants/ui';
import { useUiStore } from '../store';

export default function RightHelpSidebar() {
  const { isOpenHelpSidebar, setHelpSidebarOpen } = useUiStore();
  const rightSidebarRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpenHelpSidebar) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!rightSidebarRef.current?.contains(event.target as Node)) {
        setHelpSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpenHelpSidebar, setHelpSidebarOpen]);

  return (
    <div
      ref={rightSidebarRef}
      className={`fixed right-0 top-0 h-full bg-white shadow-xl rounded-l-2xl transition-transform duration-300 ease-in-out z-${SIDEBAR_Z_INDEX} ${
        isOpenHelpSidebar ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Sidebar Header */}
      <div className="p-4 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-800">{t('common:help.title')}</h3>
        <Button
          variant="text"
          onClick={() => setHelpSidebarOpen(false)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <CloseIcon className="w-5 h-5 text-gray-500" />
        </Button>
      </div>

      {/* Quick Help Options */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-4">
          <a href={HELP_CENTER_URL} target="_blank" rel="noopener noreferrer">
            <div className="flex flex-col items-center justify-center p-4 border-gray-200 border rounded-2xl hover:bg-gray-100 h-32">
              <ClipboardUnknownIcon size={24} className="text-gray-600 mb-2" />
              <span className="text-sm text-center">{t('common:help.toHelpCenter')}</span>
            </div>
          </a>
          <a href={CUSTOMER_PORTAL_URL} target="_blank" rel="noopener noreferrer">
            <div className="flex flex-col items-center justify-center p-4 border-gray-200 border rounded-2xl hover:bg-gray-100 h-32">
              <TalksIcon size={24} className="text-gray-600 mb-2" />
              <span className="text-sm text-center">{t('common:help.toCustomerPortal')}</span>
            </div>
          </a>
        </div>
      </div>

      {/* Help Links */}
      <div className="px-4">
        <div className="space-y-2">
          <a href={FAQ_URL} target="_blank" rel="noopener noreferrer">
            <Button
              variant="text"
              className="w-full p-3 text-left hover:bg-gray-50 rounded-lg flex items-center justify-between group"
            >
              {t('common:help.faq')}
              <ExternalOutIcon size={16} className="text-gray-500 group-hover:text-gray-600" />
            </Button>
          </a>
          <a href={UPDATE_INFO_URL} target="_blank" rel="noopener noreferrer">
            <Button
              variant="text"
              className="w-full p-3 text-left hover:bg-gray-50 rounded-lg flex items-center justify-between group"
            >
              {t('common:help.updateInfo')}
              <ExternalOutIcon size={16} className="text-gray-500 group-hover:text-gray-600" />
            </Button>
          </a>
          <a href={COLUMN_URL} target="_blank" rel="noopener noreferrer">
            <Button
              variant="text"
              className="w-full p-3 text-left hover:bg-gray-50 rounded-lg flex items-center justify-between group"
            >
              {t('common:help.column')}
              <ExternalOutIcon size={16} className="text-gray-500 group-hover:text-gray-600" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
