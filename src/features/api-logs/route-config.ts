import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import ApiLogsPage from './routes/index';

export const apiLogsRoutesConfig = {
  apiLogs: {
    path: PageDef[PageEnum.API_LOGS].path,
    component: ApiLogsPage,
  },
};
