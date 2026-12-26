function validateBorrowRequest(data) {
  const errors = [];

  if (!data.equipment_id) {
    errors.push('Equipment is required.');
  }

  if (!data.requested_start_date) {
    errors.push('Start date is required.');
  }

  if (!data.requested_due_date) {
    errors.push('Due date is required.');
  }

  if (
    data.requested_start_date &&
    data.requested_due_date &&
    new Date(data.requested_due_date) < new Date(data.requested_start_date)
  ) {
    errors.push('Due date cannot be earlier than start date.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = { validateBorrowRequest };