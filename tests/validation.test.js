const { validateBorrowRequest, validateRequestPurpose } = require('../utils/validation');

describe('Borrow Request Validation', () => {

  it('should accept a valid borrowing request', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '2026-12-27',
      requested_due_date: '2026-12-28'
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject a request without equipment', () => {
    const result = validateBorrowRequest({
      equipment_id: '',
      requested_start_date: '2026-12-27',
      requested_due_date: '2026-12-28'
    });

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Equipment is required.');
  });

  it('should reject a request without a start date', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '',
      requested_due_date: '2026-12-28'
    });

    expect(result.errors).toContain('Start date is required.');
  });

  it('should reject a request without a due date', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '2026-12-27',
      requested_due_date: ''
    });

    expect(result.errors).toContain('Due date is required.');
  });

  it('should reject a due date earlier than the start date', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '2026-12-28',
      requested_due_date: '2026-12-27'
    });

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      'Due date cannot be earlier than start date.'
    );
  });
    it('should reject a request with all fields missing', () => {
    const result = validateBorrowRequest({});

    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });

  it('should accept a request with the same start and due date', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '2026-12-27',
      requested_due_date: '2026-12-27'
    });

    expect(result.isValid).toBe(true);
  });

  it('should accept a numeric equipment ID', () => {
    const result = validateBorrowRequest({
      equipment_id: 25,
      requested_start_date: '2026-12-27',
      requested_due_date: '2026-12-29'
    });

    expect(result.isValid).toBe(true);
  });

  it('should accept a string equipment ID', () => {
    const result = validateBorrowRequest({
      equipment_id: '25',
      requested_start_date: '2026-12-27',
      requested_due_date: '2026-12-29'
    });

    expect(result.isValid).toBe(true);
  });

  it('should accept a request spanning different months', () => {
    const result = validateBorrowRequest({
      equipment_id: 1,
      requested_start_date: '2026-12-30',
      requested_due_date: '2027-01-02'
    });

    expect(result.isValid).toBe(true);
  });
});

describe('Borrow Request Purpose Validation', () => {
  it('accepts a valid purpose', () => {
    expect(validateRequestPurpose('scholarship application').valid).toBe(true);
  });

  it.each([
    ['4 characters below minimum', false, 'abcd'],
    ['5 characters at minimum', true, 'abcde'],
    ['500 characters at maximum', true, 'x'.repeat(500)],
    ['501 characters above maximum', false, 'x'.repeat(501)]
  ])('purpose of %s', (label, expected, purpose) => {
    expect(validateRequestPurpose(purpose).valid).toBe(expected);
  });

  it('rejects an empty purpose', () => {
    expect(validateRequestPurpose('').valid).toBe(false);
  });

  it('rejects a purpose containing only spaces', () => {
    expect(validateRequestPurpose('   ').valid).toBe(false);
  });

  it('trims surrounding whitespace before measuring', () => {
    const result = validateRequestPurpose('  scholarship  ');
    expect(result.value).toBe('scholarship');
    expect(result.valid).toBe(true);
  });

  it('handles a missing body without throwing', () => {
    expect(validateRequestPurpose()).toEqual({
      valid: false,
      value: '',
      errors: ['Purpose must be 5–500 characters.']
    });
  });
});