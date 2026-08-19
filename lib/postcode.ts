interface DaumPostcodeData {
  zonecode: string;
  roadAddress: string;
  autoRoadAddress: string;
  jibunAddress: string;
  autoJibunAddress: string;
}

declare global {
  interface Window {
    daum: {
      Postcode: new (options: {
        oncomplete: (data: DaumPostcodeData) => void;
      }) => { open: () => void };
    };
  }
}

/**
 * 다음 우편번호 팝업을 열고 선택 결과를 콜백으로 넘긴다.
 * 스크립트는 app/[locale]/(main)/layout.tsx에서 전역 로드한다.
 *
 * 브라우저 전용이므로 'use client' 컴포넌트에서만 호출할 것.
 */
export function openPostcode(
  onComplete: (result: { zipCode: string; address: string }) => void,
): void {
  new window.daum.Postcode({
    oncomplete(data) {
      onComplete({
        zipCode: data.zonecode,
        address:
          data.roadAddress || data.autoRoadAddress || data.jibunAddress || data.autoJibunAddress,
      });
    },
  }).open();
}
