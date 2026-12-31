import Source from './Source.jsx';

// 망설임을 재는 방법(lib/hesitation.js). 첫 화면과 친구가 여는 화면(/ask)에 함께 쓴다.
const STUDY = 'https://dlab.sauder.ubc.ca/sjdm/journal/18/181101/jdm181101.html'; // Revealed strength of preference: Inference from response times
export default function How() {
  return (
    <section className="about">
      <h2>별로라고 눌러도 손은 멈춰요</h2>
      <p>먹고 싶은데 가격이나 배달비가 걸리면, 별로라고 누르면서도 손이 잠깐 멈춰요. 마음이 반반일수록 고르는 데 오래 걸린다는 연구도 있어요. <Source href={STUDY}>Konovalov와 Krajbich, 2019</Source></p>
      <ol className="steps">
        <li>글자를 읽고 누르는 데 걸린 시간은 빼요.</li>
        <li>평소보다 1.5배 넘게 걸린 음식은 한 번 더 물어요.</li>
        <li>답을 바꾸거나 또 멈추면, 끌리는 음식이에요.</li>
      </ol>
      <p>별로라고 한 음식을 빼는 앱이 아니에요. 그 속에서 내가 끌리고 있던 메뉴를 찾아 드려요.</p>
      <h3>고르는 동안 글자 하나만 보이는 까닭</h3>
      <p>눈이 다른 데로 가면 그 시간까지 망설임으로 재게 돼요. 그래서 음식 이름 하나만 크게 두고, 바늘은 이미 망설였다고 본 뒤에만 떨려요. 아래쪽은 별로와 좋아 두 칸으로 채워서, 한 손에 들고 엄지로 누르면 돼요. 흰색은 지금 누를 것과 봐야 할 것에만 써요.</p>
    </section>
  );
}
