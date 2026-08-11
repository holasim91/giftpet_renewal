import { notFound } from 'next/navigation';

// 미들웨어가 모든 요청을 [locale] 아래로 보내므로 매칭되지 않은 경로도 여기서 받는다.
// (main) 그룹 안에 두어야 not-found.tsx가 레이아웃(폰트·globals.css·헤더)과 함께 렌더된다.
export default function CatchAllNotFound(): never {
  notFound();
}
