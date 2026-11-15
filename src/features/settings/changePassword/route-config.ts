import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsChangePassword from '../routes/changePassword';

export const changePasswordRoutesConfig = {
  settingsChangePassword: {
    path: PageDef[PageEnum.SETTINGS_CHANGE_PASSWORD].path,
    component: SettingsChangePassword,
  },
};
