export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, '');
  if (d.length === 11) return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) {
    if (d.startsWith('02')) return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  }
  return phone;
}

/**
 * 입력값에서 숫자만 남기고 11자리로 자른다.
 *
 * 전화번호는 숫자만으로 저장한다. 하이픈 유무가 경로마다 다르면
 * 같은 번호가 DB에 두 형식으로 쌓여 조회·중복 확인이 어긋난다.
 * 표시할 때만 formatPhone으로 하이픈을 넣는다.
 */
export function normalizePhone(input: string): string {
  return input.replace(/\D/g, '').slice(0, 11);
}

/** 저장 형식(숫자만) 기준 유효성. 지역번호 포함 9~11자리를 허용한다. */
export function isValidPhone(phone: string): boolean {
  return /^\d{9,11}$/.test(phone);
}
