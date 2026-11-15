import * as yup from 'yup';

yup.setLocale({
  mixed: {
    default: 'The input value is invalid',
    required: 'This field is required',
    notType: ({ type }) => {
      if (type === 'number') {
        return 'Enter a number';
      }
      if (type === 'date') {
        return 'Enter a date';
      }
      return 'The input value is invalid';
    },
    oneOf: 'Enter one of the following values: ${values}',
    notOneOf: 'The following values cannot be used: ${values}',
    defined: 'This field is required',
  },
  string: {
    length: 'Enter ${length} characters',
    min: 'Enter ${min} characters or more',
    max: 'Enter ${max} characters or fewer',
    matches: 'The format is invalid',
    email: 'Enter a valid email address',
    url: 'Enter a valid URL',
    trim: 'Remove leading and trailing spaces',
    lowercase: 'Enter in lowercase',
    uppercase: 'Enter in uppercase',
  },
  number: {
    min: 'Enter a value of ${min} or more',
    max: 'Enter a value of ${max} or less',
    lessThan: 'Enter a value less than ${less}',
    moreThan: 'Enter a value greater than ${more}',
    positive: 'Enter a positive value',
    negative: 'Enter a negative value',
    integer: 'Enter an integer',
  },
  date: {
    min: 'Enter a date on or after ${min}',
    max: 'Enter a date on or before ${max}',
  },
  array: {
    min: 'At least ${min} items are required',
    max: 'Use ${max} or fewer',
    length: '${length} items are required',
  },
  boolean: {
    isValue: 'Must be ${value}',
  },
});
