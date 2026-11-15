import {
  Button,
  CloseIcon,
  ExternalOutIcon,
  TalksIcon,
} from '@acme/design-system';
import { useState } from 'react';
import { FEEDBACK_FORM_URL } from '../../constants/ui';
import { useUiStore } from '../store';

export default function FeedbackFab() {
  const { isOpenHelpSidebar } = useUiStore();
  const [isOpen, setIsOpen] = useState(false);

  if (isOpenHelpSidebar) {
    return null;
  }

  return (
    <>
      {}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 z-[50] flex items-center gap-2 rounded-full bg-primary px-3 py-2 text-white shadow-lg transition-transform hover:scale-105 md:bottom-16 md:-translate-x-3/2"
        >
          <TalksIcon size={20} />
          <span className="text-sm font-medium">Feedback and Requests</span>
        </Button>
      )}

      {}
      {isOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-[50] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden h-[70vh] md:bottom-8 md:left-1/2 md:-translate-x-1/2 md:h-[600px] md:w-[480px] md:max-h-[600px]">
          {}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
            <span className="text-sm font-semibold text-gray-800">Feedback and Requests</span>
            <div className="flex items-center gap-2">
              <a
                href={FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in new tab"
              >
                <Button variant="text" className="p-1 hover:bg-gray-200 rounded">
                  <ExternalOutIcon size={16} className="text-gray-500" />
                </Button>
              </a>
              <Button
                variant="text"
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-200 rounded"
              >
                <CloseIcon className="w-4 h-4 text-gray-500" />
              </Button>
            </div>
          </div>

          {/* iframe */}
          <iframe
            src={FEEDBACK_FORM_URL}
            className="flex-1 w-full border-none"
            title="Feedback Form"
          />
        </div>
      )}
    </>
  );
}
