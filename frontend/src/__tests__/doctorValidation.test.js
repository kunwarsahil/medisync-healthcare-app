/**
 * Tests: Doctor form validation logic
 *
 * Mirrors the validate() function used in pages/Doctors.js
 * Tests cover: name length, specialization presence, hour range, hour ordering.
 */

// ── Replicated validation logic (pure function, no component needed) ──────
const validate = (form) => {
  const e = {};
  if (form.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
  if (!form.specialization.trim()) e.specialization = 'Specialization is required';
  const sh = Number(form.start_hour);
  const eh = Number(form.end_hour);
  if (isNaN(sh) || sh < 0 || sh > 23) e.start_hour = 'Must be 0–23';
  if (isNaN(eh) || eh < 0 || eh > 23) e.end_hour = 'Must be 0–23';
  if (!e.start_hour && !e.end_hour && eh <= sh) e.end_hour = 'Must be after start hour';
  return e;
};

// ── Tests ─────────────────────────────────────────────────────────────────
describe('Doctor Form Validation', () => {
  const validForm = {
    name: 'Dr. Jane Smith',
    specialization: 'Cardiology',
    start_hour: 9,
    end_hour: 17,
  };

  test('passes with valid data', () => {
    const errors = validate(validForm);
    expect(Object.keys(errors)).toHaveLength(0);
  });

  test('fails when name is too short (< 3 chars)', () => {
    const errors = validate({ ...validForm, name: 'Jo' });
    expect(errors.name).toMatch(/at least 3/i);
  });

  test('fails when name is empty', () => {
    const errors = validate({ ...validForm, name: '' });
    expect(errors.name).toBeDefined();
  });

  test('fails when name is only whitespace', () => {
    const errors = validate({ ...validForm, name: '   ' });
    expect(errors.name).toBeDefined();
  });

  test('passes when name is exactly 3 chars', () => {
    const errors = validate({ ...validForm, name: 'Ali' });
    expect(errors.name).toBeUndefined();
  });

  test('fails when specialization is empty', () => {
    const errors = validate({ ...validForm, specialization: '' });
    expect(errors.specialization).toBeDefined();
  });

  test('fails when specialization is only whitespace', () => {
    const errors = validate({ ...validForm, specialization: '   ' });
    expect(errors.specialization).toBeDefined();
  });

  test('fails when start_hour is negative', () => {
    const errors = validate({ ...validForm, start_hour: -1 });
    expect(errors.start_hour).toBeDefined();
  });

  test('fails when start_hour is greater than 23', () => {
    const errors = validate({ ...validForm, start_hour: 24 });
    expect(errors.start_hour).toBeDefined();
  });

  test('fails when end_hour is negative', () => {
    const errors = validate({ ...validForm, end_hour: -1 });
    expect(errors.end_hour).toBeDefined();
  });

  test('fails when end_hour is greater than 23', () => {
    const errors = validate({ ...validForm, end_hour: 25 });
    expect(errors.end_hour).toBeDefined();
  });

  test('fails when end_hour equals start_hour', () => {
    const errors = validate({ ...validForm, start_hour: 9, end_hour: 9 });
    expect(errors.end_hour).toMatch(/after start/i);
  });

  test('fails when end_hour is before start_hour', () => {
    const errors = validate({ ...validForm, start_hour: 17, end_hour: 9 });
    expect(errors.end_hour).toMatch(/after start/i);
  });

  test('passes with boundary hours 0 and 23', () => {
    const errors = validate({ ...validForm, start_hour: 0, end_hour: 23 });
    expect(Object.keys(errors)).toHaveLength(0);
  });

  test('returns multiple errors at once', () => {
    const errors = validate({ name: 'Jo', specialization: '', start_hour: 9, end_hour: 17 });
    expect(errors.name).toBeDefined();
    expect(errors.specialization).toBeDefined();
    expect(Object.keys(errors)).toHaveLength(2);
  });
});
