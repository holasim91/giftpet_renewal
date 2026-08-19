import { describe, it, expect } from 'vitest';
import { formatPhone, normalizePhone, isValidPhone } from './format';

describe('formatPhone', () => {
  it('01012345678 → 010-1234-5678', () => {
    expect(formatPhone('01012345678')).toBe('010-1234-5678');
  });

  it('01099992222 → 010-9999-2222', () => {
    expect(formatPhone('01099992222')).toBe('010-9999-2222');
  });

  it('이미 포맷된 번호 → 그대로', () => {
    expect(formatPhone('010-1234-5678')).toBe('010-1234-5678');
  });
});

describe('normalizePhone', () => {
  it('하이픈을 제거한다', () => {
    expect(normalizePhone('010-1234-5678')).toBe('01012345678');
  });

  it('숫자만 입력된 값은 그대로', () => {
    expect(normalizePhone('01012345678')).toBe('01012345678');
  });

  it('11자리를 넘으면 잘라낸다', () => {
    expect(normalizePhone('010123456789999')).toBe('01012345678');
  });

  it('두 입력 경로가 같은 저장값을 만든다', () => {
    expect(normalizePhone('010-1234-5678')).toBe(normalizePhone('01012345678'));
  });
});

describe('isValidPhone', () => {
  it('9~11자리 숫자 통과', () => {
    expect(isValidPhone('01012345678')).toBe(true);
    expect(isValidPhone('021234567')).toBe(true);
  });

  it('9자리 미만 거부', () => {
    expect(isValidPhone('0101234')).toBe(false);
  });

  it('숫자 아닌 문자가 있으면 거부 (정규화 전 값)', () => {
    expect(isValidPhone('010-1234-5678')).toBe(false);
  });
});
