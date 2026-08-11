import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// next/link·next/navigation 대신 이 래퍼를 쓴다.
// 현재 로케일을 자동으로 유지해 /ja/shop에서 누른 링크가 /shop으로 떨어지지 않게 한다.
// 주의: usePathname()은 로케일 접두사를 뺀 경로를 반환한다 (활성 상태 비교에 그대로 쓰면 됨).
const navigation = createNavigation(routing);

export const { Link, usePathname, useRouter } = navigation;

// TypeScript는 구조분해로 만든 const에는 never-narrowing을 적용하지 않는다.
// 명시적 타입 주석이 있어야 `if (!x) redirect(...)` 뒤에서 x가 좁혀진다.
export const redirect: typeof navigation.redirect = navigation.redirect;
