/**
 * ModalProvider owns the open/closed state of the site-wide pop-up dialogs
 * (the Contact modal and the Email modal).
 *
 * Fits in: one of the providers in RootProviders, so it sits above every page.
 *          Any component can open/close a modal via the useModal() hook.
 * Note:    each dialog loads on first use and stays mounted across navigation.
 */
import React, { createContext, lazy, Suspense, useContext, useReducer, ReactNode } from 'react';
import { track } from '@/utils';

const ContactModal = lazy(() => import('@/components/modals/ContactModal').then(m => ({ default: m.ContactModal })));
const EmailModal = lazy(() => import('@/components/modals/EmailModal').then(m => ({ default: m.EmailModal })));

// A closed dialog stays mounted so it can finish its exit animation and
// restore body scrolling. An unopened one shouldn't trigger a download.
type ModalState = 'unopened' | 'open' | 'closed';

function setVisibility(state: ModalState, open: boolean): ModalState {
  if (open) return 'open';
  return state === 'unopened' ? 'unopened' : 'closed';
}

interface ModalContextType {
  isContactModalOpen: boolean;
  setIsContactModalOpen: (open: boolean) => void;
  openContactModal: () => void;
  closeContactModal: () => void;
  isEmailModalOpen: boolean;
  openEmailModal: () => void;
  closeEmailModal: () => void;
}

// Defaults to `undefined` so useModal() can throw a clear error when a consumer
// isn't wrapped in <ModalProvider>.
const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contact, setIsContactModalOpen] = useReducer(setVisibility, 'unopened');
  const [email, setIsEmailModalOpen] = useReducer(setVisibility, 'unopened');

  // Record open events so reach-out frequency shows up in analytics.
  const openContactModal = () => { track('contact-open'); setIsContactModalOpen(true); };
  const closeContactModal = () => setIsContactModalOpen(false);
  const openEmailModal = () => { track('email-open'); setIsEmailModalOpen(true); };
  const closeEmailModal = () => setIsEmailModalOpen(false);

  return (
    <ModalContext.Provider
      value={{
        isContactModalOpen: contact === 'open',
        setIsContactModalOpen,
        openContactModal,
        closeContactModal,
        isEmailModalOpen: email === 'open',
        openEmailModal,
        closeEmailModal,
      }}
    >
      {children}
      {contact !== 'unopened' && <Suspense fallback={null}><ContactModal /></Suspense>}
      {email !== 'unopened' && <Suspense fallback={null}><EmailModal /></Suspense>}
    </ModalContext.Provider>
  );
};

/**
 * useModal the hook components call to read modal state or open/close a modal.
 */
export const useModal = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};
