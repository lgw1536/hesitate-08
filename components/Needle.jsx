// 첫 화면의 선: 별로 위를 지나다가 좋아 앞에서 딱 0.8초 멈췄다가 넘어간다. 이 서비스가 무엇을 재는지 말 대신 한 번 보여 준다.
export default function Needle() {
  return <div className="needle" aria-hidden="true"><i /><svg viewBox="0 0 60 72" preserveAspectRatio="none"><path d="M0 72H7L12 59L18 78L27 4L36 86L42 55L48 72H60" /></svg><i /></div>;
}
