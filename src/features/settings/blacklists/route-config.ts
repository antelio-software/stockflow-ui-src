import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsBlacklists from '../routes/blacklists';
import SettingsBlacklistsBulk from '../routes/blacklistsBulk';
import SettingsBlacklistsCreate from '../routes/blacklistsCreate';

export const blacklistsRoutesConfig = {
  settingsBlacklists: {
    path: PageDef[PageEnum.SETTINGS_BLACKLISTS].path,
    component: SettingsBlacklists,
  },
  settingsBlacklistsCreate: {
    path: PageDef[PageEnum.SETTINGS_BLACKLISTS_CREATE].path,
    component: SettingsBlacklistsCreate,
  },
  settingsBlacklistsBulk: {
    path: PageDef[PageEnum.SETTINGS_BLACKLISTS_BULK].path,
    component: SettingsBlacklistsBulk,
  },
};
