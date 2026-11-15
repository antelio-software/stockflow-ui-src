import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import DashboardPage from './routes/index';

export const dashboardRoutesConfig = {
  dashboard: {
    path: PageDef[PageEnum.DASHBOARD].path,
    component: DashboardPage,
  },
};
