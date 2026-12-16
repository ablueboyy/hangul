/**
 * 把相似的單字放在一起：方位、數字、家人……還有只差在平音／激音／硬音的那種。
 *
 * 單字本身都在 vocab.ts，這裡只用 ko 去對。分成兩種：
 * - set：同一類的字（方位、數字），測驗的干擾選項從整組裡抽，逼你分清楚 위／아래／밑
 * - contrast：長得像、念起來也像的字，每一列是一小組，干擾選項先從同一列抽，
 *   而且多出聽力題 —— 불／풀／뿔 光看字很好分，用聽的才知道你分不分得出來
 */

export interface ThemeRow {
  /** 這一列在比什麼，例如「ㅂ ㅍ ㅃ」 */
  label?: string
  words: string[]
}

export interface Theme {
  id: string
  title: string
  icon: string
  kind: 'set' | 'contrast'
  note: string
  rows: ThemeRow[]
}

export const THEMES: Theme[] = [
  {
    id: 'tense',
    title: '平音・激音・硬音',
    icon: '💨',
    kind: 'contrast',
    note: '平音輕輕送氣、激音（ㅋㅌㅍㅊ）用力噴氣、硬音（ㄲㄸㅃㅆㅉ）喉嚨繃緊不送氣。拿手放嘴巴前面念念看。',
    rows: [
      { label: 'ㅂ ㅍ ㅃ', words: ['불', '풀', '뿔'] },
      { label: 'ㄷ ㅌ ㄸ', words: ['달', '탈', '딸'] },
      { label: 'ㅈ ㅊ ㅉ', words: ['자다', '차다', '짜다'] },
      { label: 'ㅈ ㅊ ㅉ', words: ['지다', '치다', '찌다'] },
      { label: 'ㄱ ㅋ ㄲ', words: ['개다', '캐다', '깨다'] },
      { label: 'ㅂ ㅍ', words: ['발', '팔'] },
      { label: 'ㅂ ㅍ', words: ['비', '피'] },
      { label: 'ㅂ ㅃ', words: ['방', '빵'] },
      { label: 'ㄱ ㅋ', words: ['공', '콩'] },
      { label: 'ㅋ ㄲ', words: ['크다', '끄다'] },
      { label: 'ㅌ ㄸ', words: ['턱', '떡'] },
      { label: 'ㅅ ㅆ', words: ['살', '쌀'] },
      { label: 'ㅅ ㅆ', words: ['사다', '싸다'] },
    ],
  },
  {
    id: 'final',
    title: '寫法不同、念起來一樣',
    icon: '🔇',
    kind: 'contrast',
    note: '收音只有 7 種念法（ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ）。ㅅ ㅈ ㅊ ㅌ ㅎ 放在收音都念 [ㄷ]，ㅍ 念 [ㅂ]，ㄲ ㅋ 念 [ㄱ]，所以單獨念的時候只能靠意思分。',
    rows: [
      { label: '都念 [낟]', words: ['낫', '낮', '낯'] },
      { label: '都念 [빋]', words: ['빗', '빚'] },
      { label: '都念 [입]', words: ['입', '잎'] },
      { label: '收音念 [ㄷ]', words: ['곧', '밑', '옷', '겉', '끝', '맛', '꽃', '밭', '솥', '홑'] },
      { label: '收音念 [ㄱ]', words: ['밖', '부엌', '목', '턱', '떡', '책'] },
      { label: '收音念 [ㅂ]', words: ['앞', '숲', '무릎', '옆', '집', '밥'] },
    ],
  },
  {
    id: 'direction',
    title: '方位',
    icon: '🧭',
    kind: 'set',
    note: '上下左右、前後、裡外、旁邊。위 和 아래 是一對，밑 是「底下」。',
    rows: [
      { label: '上下', words: ['위', '아래', '밑'] },
      { label: '左右', words: ['왼쪽', '오른쪽'] },
      { label: '前後', words: ['앞', '뒤'] },
      { label: '裡外旁', words: ['안', '밖', '옆'] },
    ],
  },
  {
    id: 'sino-num',
    title: '漢字語數字 1～10',
    icon: '🔢',
    kind: 'set',
    note: '日期、電話號碼、價錢、分鐘用這套。',
    rows: [{ words: ['일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'] }],
  },
  {
    id: 'native-num',
    title: '固有語數字 1～10',
    icon: '✋',
    kind: 'set',
    note: '數東西、年紀、幾點用這套。1～4 後面接單位時會掉收音：하나 → 한 개、둘 → 두 명。',
    rows: [
      { words: ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'] },
      { label: '加單位時', words: ['한', '두', '세', '네'] },
    ],
  },
  {
    id: 'this-that',
    title: '이・그・저',
    icon: '👉',
    kind: 'set',
    note: '이 = 靠近我、그 = 靠近你（或剛剛說過的）、저 = 離我們都遠。',
    rows: [
      { label: '東西', words: ['이것', '그것', '저것'] },
      { label: '地方', words: ['여기', '거기', '저기'] },
    ],
  },
  {
    id: 'question',
    title: '疑問詞',
    icon: '❓',
    kind: 'set',
    note: '무엇 是正式的「什麼」，口語縮成 뭐。',
    rows: [{ words: ['누구', '무엇', '뭐', '어디', '언제', '왜'] }],
  },
  {
    id: 'family',
    title: '家人',
    icon: '👨‍👩‍👧',
    kind: 'set',
    note: '哥哥姊姊要看「誰在叫」：男生叫 형・누나，女生叫 오빠・언니。',
    rows: [
      { label: '長輩', words: ['할아버지', '할머니', '아버지', '어머니', '아빠', '엄마'] },
      { label: '男生叫', words: ['형', '누나'] },
      { label: '女生叫', words: ['오빠', '언니'] },
      { label: '其他', words: ['동생', '아우', '아들', '딸', '아내', '가족'] },
    ],
  },
  {
    id: 'body',
    title: '身體',
    icon: '🧍',
    kind: 'set',
    note: '從頭到腳。',
    rows: [
      { label: '頭', words: ['머리', '이마', '얼굴', '눈', '코', '입', '귀', '혀', '턱', '목'] },
      { label: '手', words: ['어깨', '팔', '손목'] },
      { label: '腳', words: ['허리', '다리', '무릎', '발'] },
      { label: '其他', words: ['몸', '뼈', '피', '털', '살'] },
    ],
  },
  {
    id: 'time',
    title: '季節和時間',
    icon: '🌸',
    kind: 'set',
    note: '봄 여름 가을 겨울。',
    rows: [
      { label: '季節', words: ['봄', '여름', '가을', '겨울'] },
      { label: '時間', words: ['오늘', '내일', '낮', '오후', '봄날'] },
    ],
  },
  {
    id: 'clothes',
    title: '衣物',
    icon: '👕',
    kind: 'set',
    note: '외투、겉옷、코트 都是穿在外面的。',
    rows: [
      { words: ['옷', '겉옷', '외투', '코트', '스웨터', '티셔츠', '상의', '하의', '바지', '치마', '양말', '모자'] },
    ],
  },
]

export const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]))

export const themeWords = (t: Theme): string[] => t.rows.flatMap((r) => r.words)
