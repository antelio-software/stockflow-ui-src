import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  FileInput,
  FileTextIcon,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useState } from 'react';
import { ValidationError } from 'yup';
import { getCsvFormatOptions } from '../../../../../shared/constants/const';
import type { ImportStatus } from '../../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import {
  decodeCsvFile,
  normalizeCsvNumericLikeValue,
  parseCsvRows,
} from '../../../../../shared/utils/csvUtil';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import { useImportEcCustomersCsvMutation } from '../../hooks';
import { deliveriesBulkRowSchema } from '../form';

const TEMPLATE_PATH = '/templates/deliveries-template.csv';
const TEMPLATE_FILE_NAME = 'Delivery Destination Settings Bulk Registration Template.csv';

type UploadErrorDetail = {
  rowNumber: number;
  message: string;
};

interface DeliveriesBulkFormProps {
  onBackToList: () => void;
}

interface UploadSectionProps {
  selectedEncoding: string;
  onEncodingChange: (value: string) => void;
  csvEncodingOptions: { value: string; label: string }[];
  fileInputKey: number;
  onFileChange: (file: File | null) => void;
  selectedFile: File | null;
  onTemplateDownload: () => void;
  onUpload: () => void;
  isPending: boolean;
}

const ResultHeader: React.FC = () => (
  <div className="grid grid-cols-12 text-sm gap-1 rounded-t-lg">
    <div className="col-span-1 whitespace-nowrap text-sm text-gray-700 ml-1">
      {t('setting.deliveries:bulkForm.result.header.rowNumber')}
    </div>
    <div className="col-span-11 pl-3 text-sm text-gray-700">
      {t('setting.deliveries:bulkForm.result.header.message')}
    </div>
  </div>
);

interface SuccessPanelProps {
  successCount: number;
  onBackToList: () => void;
}

const SuccessPanel: React.FC<SuccessPanelProps> = ({ successCount, onBackToList }) => (
  <div className="flex flex-col gap-4">
    <ResultHeader />
    <div className="flex flex-col items-center justify-center rounded-md bg-white pb-6 pt-5 text-center">
      <div className="flex h-17 items-center justify-center rounded-full">
        <CheckCircleFilledIcon className="h-10 w-10 text-emerald-500" />
      </div>
      <p className="text-sm font-semibold text-gray-800">
        {t('setting.deliveries:bulkForm.result.success.description', {
          count: successCount,
        })}
      </p>
      <Button
        className="mt-5 h-8 px-3 text-sm text-gray-500"
        variant="outline"
        type="button"
        onClick={onBackToList}
      >
        {t('setting.deliveries:bulkForm.result.success.button')}
      </Button>
    </div>
  </div>
);

interface ErrorListProps {
  errorDetails: UploadErrorDetail[];
}

const ErrorList: React.FC<ErrorListProps> = ({ errorDetails }) => (
  <div className="flex flex-col gap-4">
    <ResultHeader />
    <div>
      {errorDetails.map((error, index) => (
        <div
          key={`${error.rowNumber ?? 'unknown'}-${index}`}
          className="rounded-lg border-2 border-red-200 bg-red-50 grid grid-cols-12 p-3 mb-2"
        >
          <div className="text-sm font-semibold text-red-800 col-span-1 whitespace-nowrap ml-1">
            {t('setting.deliveries:bulkForm.result.error.rowLabel', {
              rowNumber: error.rowNumber ?? '-',
            })}
          </div>
          <div className="flex text-sm font-semibold text-red-800 col-span-11 pl-1">
            {error.message}
            <div className="flex flex-1 justify-end">
              <CancelCircleFilledIcon className="h-5 w-5 bg-red-50 text-red-300" aria-hidden />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const UploadSection: React.FC<UploadSectionProps> = ({
  selectedEncoding,
  onEncodingChange,
  csvEncodingOptions,
  fileInputKey,
  onFileChange,
  selectedFile,
  onTemplateDownload,
  onUpload,
  isPending,
}) => (
  <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
    <div className="grid gap-4 md:grid-cols-[20%_1fr_auto]">
      <div>
        <Label htmlFor="deliveries-import-charset" className="text-base h-7">
          <Badge size="sm" className="mr-1.5">
            {t('common:required')}
          </Badge>
          <span className="inline-flex items-center gap-1">
            {t('setting.deliveries:bulkForm.file.charset')}
            <HintTooltipAuto
              i18nKey="setting.deliveries:bulkForm.file.charset"
              fallbackHintKey="parseFile.characterEncoding"
            />
          </span>
        </Label>
        <Select value={selectedEncoding} onValueChange={onEncodingChange}>
          <SelectTrigger id="deliveries-import-charset" className="rounded-sm bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {csvEncodingOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="deliveries-csv-file" className="text-base h-7">
          <Badge size="sm" className="mr-1.5">
            {t('common:required')}
          </Badge>
          <span className="inline-flex items-center gap-1">
            {t('setting.deliveries:bulkForm.file.label')}
            <HintTooltipAuto
              i18nKey="setting.deliveries:bulkForm.file.label"
              fallbackHintKey="parseFile.importFile"
            />
          </span>
        </Label>
        <FileInput
          key={fileInputKey}
          id="deliveries-csv-file"
          className="rounded border-gray-400 bg-white"
          placeholder={t('setting.deliveries:bulkForm.file.placeholder')}
          onChange={(event) => {
            const file = event.target.files?.[0] || null;
            onFileChange(file);
          }}
          accept=".csv"
          buttonText={t('setting.deliveries:bulkForm.file.button')}
        />
      </div>
      <div className={`mt-8 flex ${selectedFile ? 'items-center' : 'items-end'}`}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-gray-500"
          onClick={onTemplateDownload}
        >
          <FileTextIcon className="mr-2 text-gray-500" />
          {t('setting.deliveries:bulkForm.template')}
        </Button>
      </div>
    </div>
    <Separator className="mt-4" />
    <div className="mt-3 flex justify-center">
      <Button
        type="button"
        size="sm"
        className="min-w-24"
        onClick={onUpload}
        disabled={!selectedFile || isPending}
      >
        {t('setting.deliveries:bulkForm.submitButton')}
      </Button>
    </div>
  </div>
);

interface ResultSectionProps {
  isUploaded: boolean;
  status: ImportStatus;
  successCount: number;
  errorDetails: UploadErrorDetail[];
  onBackToList: () => void;
}

const ResultSection: React.FC<ResultSectionProps> = ({
  isUploaded,
  status,
  successCount,
  errorDetails,
  onBackToList,
}) => {
  if (!isUploaded || status === 'idle') return null;

  return (
    <div>
      <h3 className="font-semibold">
        {t('setting.deliveries:bulkForm.result.title')}
        <Badge
          variant="default"
          className={`ml-2 px-1 py-1.5 text-sm border-none rounded-full w-4 h-4 ${
            status === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
          }`}
        >
          {status === 'success' ? successCount : errorDetails.length}
        </Badge>
      </h3>
      {status === 'error' && (
        <div className="mt-1 text-sm text-gray-500">
          {t('setting.deliveries:bulkForm.result.error.description')}
        </div>
      )}

      <div className="mt-6 rounded-xl bg-gray-50 p-4">
        {status === 'success' && (
          <SuccessPanel successCount={successCount} onBackToList={onBackToList} />
        )}

        {status === 'error' && errorDetails.length > 0 && <ErrorList errorDetails={errorDetails} />}
      </div>
    </div>
  );
};

const DeliveriesBulkForm: React.FC<DeliveriesBulkFormProps> = ({ onBackToList }) => {
  const [selectedEncoding, setSelectedEncoding] = useState<string>('auto');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [isUploaded, setIsUploaded] = useState<boolean>(false);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [successCount, setSuccessCount] = useState<number>(0);
  const [errorDetails, setErrorDetails] = useState<UploadErrorDetail[]>([]);
  const { mutateAsync: importCsv, isPending } = useImportEcCustomersCsvMutation();
  const csvEncodingOptions = getCsvFormatOptions(t);

  const validateCsvFile = async (file: File) => {
    const content = await decodeCsvFile(file, selectedEncoding);
    const rows = parseCsvRows(content, { padToHeader: true });
    if (rows.length <= 1) return { errors: [], rowCount: 0 };

    const schema = deliveriesBulkRowSchema(t);
    const errors: UploadErrorDetail[] = [];
    const dataRows = rows.slice(1);
    const rowsWithValues = dataRows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => row.some((value) => value.trim().length > 0));

    for (const { row, index } of rowsWithValues) {
      const ecCustomerCode = (row[0] ?? '').trim();
      const name = (row[1] ?? '').trim();
      const namePhonetic = (row[2] ?? '').trim();
      const zipCode = normalizeCsvNumericLikeValue(row[3] ?? '');
      const prefName = (row[4] ?? '').trim();
      const address1 = (row[5] ?? '').trim();
      const address2 = (row[6] ?? '').trim();
      const address3 = (row[7] ?? '').trim();
      const phone = normalizeCsvNumericLikeValue(row[8] ?? '');
      const eMail = (row[9] ?? '').trim();
      const memo = (row[10] ?? '').trim();

      try {
        await schema.validate(
          {
            ecCustomerCode,
            name,
            namePhonetic,
            zipCode,
            prefName,
            address1,
            address2,
            address3,
            phone,
            eMail,
            memo,
          },
          { abortEarly: false },
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          const message = error.errors.length > 0 ? error.errors.join(' / ') : error.message;
          errors.push({ rowNumber: index + 2, message });
        } else {
          errors.push({
            rowNumber: index + 2,
            message: t('setting.deliveries:bulkForm.result.error.fallbackMessage'),
          });
        }
      }
    }

    if (rowsWithValues.length === 0 && errors.length === 0) {
      errors.push({
        rowNumber: 2,
        message: t('setting.deliveries:bulkForm.validation.secondRowRequired'),
      });
    }

    return { errors, rowCount: rowsWithValues.length };
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error(t('setting.deliveries:bulkForm.toast.fileRequired'));
      return;
    }
    try {
      setStatus('idle');
      setIsUploaded(false);
      setErrorDetails([]);
      setSuccessCount(0);
      const { errors: validationErrors, rowCount } = await validateCsvFile(selectedFile);
      if (validationErrors.length > 0) {
        setStatus('error');
        setErrorDetails(validationErrors);
        setSuccessCount(0);
        setIsUploaded(true);
        toast.error(t('setting.deliveries:bulkForm.toast.uploadFailed'));
        return;
      }
      const response = await importCsv({
        characterEncoding: selectedEncoding,
        csvFile: selectedFile,
      });
      if (!response.data) {
        setStatus('error');
        setErrorDetails([
          {
            rowNumber: 1,
            message: t('setting.deliveries:bulkForm.result.error.fallbackMessage'),
          },
        ]);
        setSuccessCount(0);
        setIsUploaded(true);
        toast.error(t('setting.deliveries:bulkForm.toast.uploadFailed'));
        return;
      }

      const normalizedCreateCount = Number(response.data.createCount);
      const effectiveCreateCount = Number.isFinite(normalizedCreateCount)
        ? normalizedCreateCount
        : rowCount;
      const normalizedErrors =
        response.data.errors?.map((error, index) => {
          const rowNumber =
            typeof error.line === 'number' && Number.isFinite(error.line)
              ? Math.trunc(error.line)
              : null;
          return {
            rowNumber: rowNumber && rowNumber > 0 ? rowNumber : index + 1,
            message:
              error.error?.message || t('setting.deliveries:bulkForm.result.error.fallbackMessage'),
          };
        }) ?? [];

      setSuccessCount(effectiveCreateCount);

      if (response.status === 400 || normalizedErrors.length > 0) {
        setStatus('error');
        setErrorDetails(normalizedErrors);
        toast.error(t('setting.deliveries:bulkForm.toast.uploadFailed'));
      } else {
        setStatus('success');
        setErrorDetails([]);
        toast.success(t('setting.deliveries:bulkForm.toast.uploadSuccess'));
      }
      setIsUploaded(true);
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.deliveries:bulkForm.toast.uploadFailed')));
      setStatus('idle');
      setErrorDetails([]);
      setSuccessCount(0);
      setIsUploaded(false);
    } finally {
      setSelectedFile(null);
      setFileInputKey((prev) => prev + 1);
    }
  };

  const handleTemplateDownload = () => {
    const link = document.createElement('a');
    link.href = TEMPLATE_PATH;
    link.download = TEMPLATE_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-8">
      <UploadSection
        selectedEncoding={selectedEncoding}
        onEncodingChange={setSelectedEncoding}
        csvEncodingOptions={csvEncodingOptions}
        fileInputKey={fileInputKey}
        onFileChange={(file) => {
          setSelectedFile(file);
          setStatus('idle');
          setIsUploaded(false);
          setErrorDetails([]);
          setSuccessCount(0);
        }}
        selectedFile={selectedFile}
        onTemplateDownload={handleTemplateDownload}
        onUpload={handleUpload}
        isPending={isPending}
      />
      <ResultSection
        isUploaded={isUploaded}
        status={status}
        successCount={successCount}
        errorDetails={errorDetails}
        onBackToList={onBackToList}
      />
    </div>
  );
};

export default DeliveriesBulkForm;
