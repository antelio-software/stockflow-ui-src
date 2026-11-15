import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import ReturnsIndex from './routes/index';

const returnsSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      returnNo: yup.string().optional(),
    })
    .validateSync(search);
};

export const returnsRoutesConfig = {
  returns: {
    path: PageDef[PageEnum.RETURNS].path,
    component: ReturnsIndex,
    validateSearch: returnsSearchValidation,
  },
};
