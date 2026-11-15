import type React from 'react';
import type { Control, UseFormGetValues } from 'react-hook-form';
import type { ExportCreateFormType } from '../../form';
import { ExportCreateTopicForm } from './ExportTopicForm';

interface ExportEditTopicFormProps {
  control: Control<ExportCreateFormType>;
  getValues: UseFormGetValues<ExportCreateFormType>;
}

const ExportEditTopicForm: React.FC<ExportEditTopicFormProps> = ({ control, getValues }) => {
  return (
    <ExportCreateTopicForm control={control} getValues={getValues} skipInitialAutoReplace={true} />
  );
};

export default ExportEditTopicForm;
