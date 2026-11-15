import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Tabs, TabsContent, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import {
  type Control,
  type Resolver,
  type SubmitHandler,
  type UseFormGetValues,
  useForm,
} from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import type { ExportFormatType } from '../../dtos/dto';
import { type ExportCreateFormType, exportCreateSchema } from '../../form';
import { useCreateExportSettingsMutation } from '../../hooks';
import { ExportTabsList } from '../ExportTabsList';
import { ExportCreateFormatForm } from '../forms/ExportFormatForm';
import { ExportCreateTopicForm } from '../forms/ExportTopicForm';

interface ExportCreateFormProps {
  control: Control<ExportCreateFormType>;
  getValues: UseFormGetValues<ExportCreateFormType>;
}

const ExportCreateForm: React.FC<ExportCreateFormProps> = ({ control, getValues }) => {
  return (
    <div className="space-y-6">
      <ExportCreateFormatForm control={control} />
      <div className="border-t border-gray-200" />
      <ExportCreateTopicForm control={control} getValues={getValues} />
    </div>
  );
};

const ExportCreateSection: React.FC = () => {
  const navigate = useNavigate();
  const { mutateAsync: createExportSettings, isPending } = useCreateExportSettingsMutation();

  const exportCreateFormSchema = exportCreateSchema(t);
  const defaultFormatSet: ExportCreateFormType['formatSet'] = [];

  const { control, handleSubmit, getValues } = useForm<ExportCreateFormType>({
    resolver: yupResolver(exportCreateFormSchema) as Resolver<ExportCreateFormType>,
    defaultValues: {
      exportFormatType: 'Order',
      exportFormatName: '',
      systemMemo: '',
      characterEncoding: 'utf-8',
      csvSeparateType: 'c',
      formatSet: defaultFormatSet,
    },
    mode: 'onSubmit',
  });

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_EXPORT].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_EXPORT].path });
    }
  };

  const onSubmit: SubmitHandler<ExportCreateFormType> = async (data) => {
    if (!data.exportFormatType) {
      onError();
      return;
    }

    const trimmedExportFormatName = data.exportFormatName.trim();

    if (!trimmedExportFormatName) {
      toast.error(t('setting.export:create.toast.failed'));
      return;
    }

    try {
      const trimmedFormatSet = data.formatSet.map((format, index) => ({
        layoutOrder: index,
        csvColumnName: format.csvColumnName.trim(),
        dbColumnName: format.dbColumnName,
        fixedValue: format.dbColumnName === 'FixedValue' ? format.fixedValue?.trim() || null : null,
      }));

      const hasEmptyCsvColumnName = trimmedFormatSet.some((item) => item.csvColumnName === '');

      if (hasEmptyCsvColumnName) {
        toast.error(t('setting.export:create.toast.failed'));
        return;
      }

      const payload = {
        exportFormatType: data.exportFormatType as ExportFormatType,
        exportFormatName: data.exportFormatName.trim(),
        systemMemo: data.systemMemo?.trim() || null,
        characterEncoding: data.characterEncoding,
        csvSeparateType: data.csvSeparateType,
        formatSet: trimmedFormatSet,
      };

      await createExportSettings(payload);
      toast.success(t('setting.export:create.toast.success'));
      handleBack();
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.export:create.toast.failed')));
    }
  };

  const onError = () => {
    toast.error(t('setting.export:create.toast.failed'));
  };

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate>
        <FeatureCard className="max-md:mx-0 max-md:mb-24">
          <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
            <ExportTabsList active="new" />

            <TabsContent value="new" className="mt-6 max-md:mt-4">
              <ExportCreateForm control={control} getValues={getValues} />
            </TabsContent>
          </div>
          <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
            <Button
              variant="outline"
              type="button"
              onClick={handleBack}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              {t('setting.export:create.actions.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
              {t('setting.export:create.actions.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default ExportCreateSection;
