import { create } from 'zustand';
import { PageEnum } from '../constants/pageDef';

interface UiState {
  menuSidebar: {
    isOpen: boolean;
    currentParentPage: PageEnum;
  };
  setMenuSidebarOpen: (isOpen: boolean) => void;
  setCurrentParentPage: (page: PageEnum) => void;
  isOpenHelpSidebar: boolean;
  setHelpSidebarOpen: (isOpen: boolean) => void;
}

export const useUiStore = create<UiState>((set, _) => ({
  menuSidebar: {
    isOpen: false,
    currentParentPage: PageEnum.DASHBOARD,
  },
  setMenuSidebarOpen: (isOpen) =>
    set((state) => ({ menuSidebar: { ...state.menuSidebar, isOpen } })),
  setCurrentParentPage: (currentParentPage) =>
    set((state) => ({ menuSidebar: { ...state.menuSidebar, currentParentPage } })),
  isOpenHelpSidebar: false,
  setHelpSidebarOpen: (isOpen) => set(() => ({ isOpenHelpSidebar: isOpen })),
}));
