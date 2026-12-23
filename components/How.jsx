// 망설임을 재는 방법(lib/hesitation.js). 첫 화면과 친구가 여는 화면(/ask)에 함께 쓴다.
export default function How() {
  return (
    <section className="about">
      <h2>별로라고 눌러도 손은 멈춰요</h2>
      <p>먹고 싶은데 가격이나 배달 시간이 걸리면, 별로라고 누르면서도 손이 잠깐 멈춰요. 이 앱은 그 시간을 재요.</p>
      <ol className="steps">
        <li>글자를 읽고 누르는 데 걸린 시간은 빼요.</li>
        <li>평소보다 1.5배 넘게 걸린 음식은 한 번 더 물어요.</li>
        <li>답을 바꾸거나 또 멈추면, 끌리는 음식이에요.</li>
      </ol>
      <p>새 메뉴를 추천하지 않아요. 이미 끌리고 있던 메뉴를 찾아 드려요.</p>
    </section>
  );
}
