const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9+\-\s()]{7,20}$/;

export function validateSubmission(values) {
  const errors = {};

  if (!values.full_name?.trim()) {
    errors.full_name = 'Full name is required.';
  } else if (values.full_name.trim().length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }

  if (!values.email?.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.mobile_number?.trim()) {
    errors.mobile_number = 'Mobile number is required.';
  } else if (!MOBILE_REGEX.test(values.mobile_number.trim())) {
    errors.mobile_number = 'Enter a valid mobile number.';
  }

  if (!values.department?.trim()) {
    errors.department = 'Department is required.';
  } else if (values.department.trim().length < 2) {
    errors.department = 'Department must be at least 2 characters.';
  }

  if (!values.address?.trim()) {
    errors.address = 'Address is required.';
  } else if (values.address.trim().length < 3) {
    errors.address = 'Address must be at least 3 characters.';
  }

  return errors;
}
