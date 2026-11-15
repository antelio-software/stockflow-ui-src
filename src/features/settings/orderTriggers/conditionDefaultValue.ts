import {
  DEFAULT_COMPARE_VALUE,
  EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SYS_SET,
  isExcludedBySubjectName,
} from './constants/subjectRules';
import type { InternalTriggerSubjectDto } from './dto';

export const getDefaultCompareValueBySubject = (
  subjectNameSys: string,
  subjects: InternalTriggerSubjectDto[],
) => {
  if (!subjectNameSys) {
    return '';
  }

  if (subjectNameSys === 'addressError') {
    return DEFAULT_COMPARE_VALUE;
  }

  const matchedSubject = subjects.find((subject) => subject.subjectNameSys === subjectNameSys);
  const subjectName = matchedSubject?.subjectName ?? '';

  if (
    EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SYS_SET.has(subjectNameSys) ||
    isExcludedBySubjectName(subjectName)
  ) {
    return '';
  }

  return '';
};
