// 첫 화면이 보여도 프로그램을 다 받기 전에는 눌러도 반응이 없다. 느린 휴대폰에서는 이 시간이 몇 초나 된다.
// 그래서 HTML에 넣는 이 짧은 코드가 그동안 누른 버튼을 적어 두고, 준비되면 components/Early.jsx가 대신 누른다.
// 친구나 가게 링크로 온 사람에게는 첫 카드를 가려서, 다른 화면이 잠깐 나왔다가 바뀌지 않게 한다(app/style.js의 data-link).
export const early = `(function(d){
if(/^#[ad]=/.test(location.hash)||/[?&]shop=/.test(location.search))d.link='1';
addEventListener('click',function(e){var b=e.target.closest('button');if(!d.ready&&b){window.early=b;d.early='1'}})
})(document.documentElement.dataset)`;

// 준비가 끝나면 적어 둔 버튼을 한 번 누른다. 그사이 화면이 바뀌어 없어진 버튼은 누르지 않는다.
export function catchUp(w = window, d = document.documentElement.dataset) {
  const b = w.early;
  d.ready = '1';
  delete d.link; delete d.early; delete w.early;
  if (b?.isConnected) b.click();
}
