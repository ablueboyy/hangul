/**
 * 發音規則：寫法和念法不一樣的那些情況。
 *
 * 每條規則附例子，例子的 said 是標準發音（標準發音法），wrong 是故意寫的錯誤念法，
 * 當選擇題的干擾選項 —— 大多是「規則套錯」或「忘了套」的樣子，寫法本身也會自動加進去當干擾。
 *
 * 這個檔案不 import 任何東西：scripts/make_audio.py 會直接用 node 載入它，把例子產成音檔。
 * 音檔念的是 written（TTS 會自己照規則念），所以聽到的就是 said。
 */

export interface PronExample {
  /** 寫出來的樣子 */
  written: string
  /** 實際念法，不含括號 */
  said: string
  meaning: string
  /** 錯誤念法，當干擾選項 */
  wrong: string[]
}

export type PronRuleId =
  | 'final'
  | 'liaison'
  | 'tense'
  | 'aspirate'
  | 'nasal'
  | 'liquid'
  | 'palatal'
  | 'hdrop'

export interface PronRule {
  id: PronRuleId
  title: string
  /** 一句話版本，對完答案顯示 */
  short: string
  /** 公式，一行一條 */
  pattern: string[]
  explain: string
  examples: PronExample[]
}

export const PRON_RULES: PronRule[] = [
  {
    id: 'final',
    title: '收音的 7 個代表音',
    short: '收音只念得出 ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ 七種',
    pattern: ['ㄱ ㄲ ㅋ → [ㄱ]', 'ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ → [ㄷ]', 'ㅂ ㅍ → [ㅂ]', 'ㄴ ㄹ ㅁ ㅇ 照念'],
    explain:
      '收音（받침）不管寫什麼，嘴巴只做得出七種收尾。後面沒有接母音的時候，一律換成代表音。其他規則幾乎都是從這一步開始算。',
    examples: [
      { written: '부엌', said: '부억', meaning: '廚房', wrong: ['부얻', '부업'] },
      { written: '밖', said: '박', meaning: '外面', wrong: ['받', '밥'] },
      { written: '옷', said: '옫', meaning: '衣服', wrong: ['옥', '오스'] },
      { written: '낮', said: '낟', meaning: '白天', wrong: ['낙', '나즈'] },
      { written: '꽃', said: '꼳', meaning: '花', wrong: ['꼭', '꼽'] },
      { written: '밭', said: '받', meaning: '田', wrong: ['박', '밥'] },
      { written: '잎', said: '입', meaning: '葉子', wrong: ['읻', '익'] },
      { written: '무릎', said: '무릅', meaning: '膝蓋', wrong: ['무륻', '무륵'] },
      { written: '끝', said: '끋', meaning: '結束', wrong: ['끅', '끕'] },
      { written: '겉', said: '걷', meaning: '表面', wrong: ['걱', '겁'] },
      { written: '빚', said: '빋', meaning: '債', wrong: ['빅', '빕'] },
      { written: '숲', said: '숩', meaning: '森林', wrong: ['숟', '숙'] },
    ],
  },
  {
    id: 'liaison',
    title: '連音化',
    short: '收音後面接 ㅇ 開頭的字，收音搬到後面去念',
    pattern: ['收音 + ㅇ（母音開頭）→ 收音移到後一個字'],
    explain:
      '後面的字是 ㅇ 開頭（不發音），前面的收音就直接「滑」過去當它的子音。ㅇ 收音和 ㅎ 收音不搬（ㅎ 會直接消失，見 ㅎ 脫落）。',
    examples: [
      { written: '음악', said: '으막', meaning: '音樂', wrong: ['음막', '으낙'] },
      { written: '한국어', said: '한구거', meaning: '韓語', wrong: ['항구거', '한국거'] },
      { written: '발음', said: '바름', meaning: '發音', wrong: ['발름', '바듬'] },
      { written: '직업', said: '지겁', meaning: '職業', wrong: ['직껍', '징업'] },
      { written: '졸업', said: '조럽', meaning: '畢業', wrong: ['졸럽', '조업'] },
      { written: '할아버지', said: '하라버지', meaning: '爺爺', wrong: ['할라버지', '하아버지'] },
      { written: '옷이', said: '오시', meaning: '衣服（+이）', wrong: ['오디', '오치'] },
      { written: '꽃이', said: '꼬치', meaning: '花（+이）', wrong: ['꼬시', '꼬디'] },
      { written: '앞에', said: '아페', meaning: '在前面', wrong: ['아베', '아메'] },
      { written: '밭에', said: '바테', meaning: '在田裡', wrong: ['바데', '바체'] },
      { written: '책을', said: '채글', meaning: '書（+을）', wrong: ['챙글', '채클'] },
      { written: '낟알', said: '나달', meaning: '米粒', wrong: ['난달', '나랄'] },
    ],
  },
  {
    id: 'tense',
    title: '硬音化',
    short: '收音 [ㄱ ㄷ ㅂ] 後面的 ㄱ ㄷ ㅂ ㅅ ㅈ 變硬音',
    pattern: ['[ㄱ ㄷ ㅂ] + ㄱ ㄷ ㅂ ㅅ ㅈ → ㄲ ㄸ ㅃ ㅆ ㅉ'],
    explain:
      '前一個字的收音念成 [ㄱ]、[ㄷ]、[ㅂ]（先套 7 代表音）時，喉嚨已經卡緊了，後面的平音就跟著變成硬音。',
    examples: [
      { written: '학교', said: '학꾜', meaning: '學校', wrong: ['하꾜', '항교'] },
      { written: '식당', said: '식땅', meaning: '餐廳', wrong: ['시당', '싱당'] },
      { written: '책상', said: '책쌍', meaning: '書桌', wrong: ['채상', '챙상'] },
      { written: '잡지', said: '잡찌', meaning: '雜誌', wrong: ['잡치', '잠지'] },
      { written: '입구', said: '입꾸', meaning: '入口', wrong: ['입쿠', '임구'] },
      { written: '맥주', said: '맥쭈', meaning: '啤酒', wrong: ['맥추', '맹주'] },
      { written: '숙제', said: '숙쩨', meaning: '作業', wrong: ['숙체', '숭제'] },
      { written: '낚시', said: '낙씨', meaning: '釣魚', wrong: ['나끼', '낙치'] },
      { written: '목걸이', said: '목꺼리', meaning: '項鍊', wrong: ['몽거리', '목커리'] },
      { written: '떡볶이', said: '떡뽀끼', meaning: '辣炒年糕', wrong: ['떡보기', '떵뽀끼'] },
      { written: '국밥', said: '국빱', meaning: '湯飯', wrong: ['국팝', '궁밥'] },
      { written: '돋보기', said: '돋뽀기', meaning: '放大鏡', wrong: ['돋포기', '돈보기'] },
    ],
  },
  {
    id: 'aspirate',
    title: '激音化',
    short: 'ㅎ 碰到 ㄱ ㄷ ㅂ ㅈ，合起來變成 ㅋ ㅌ ㅍ ㅊ',
    pattern: ['ㅎ + ㄱ ㄷ ㅈ → ㅋ ㅌ ㅊ', '[ㄱ ㄷ ㅂ] ㅈ + ㅎ → ㅋ ㅌ ㅍ ㅊ'],
    explain:
      'ㅎ 就是一口氣。它和 ㄱ ㄷ ㅂ ㅈ 碰在一起（前後都可以），那口氣就加到它們身上，變成送氣的激音。',
    examples: [
      { written: '좋다', said: '조타', meaning: '好', wrong: ['조다', '졷따'] },
      { written: '좋고', said: '조코', meaning: '好而且', wrong: ['조고', '졷꼬'] },
      { written: '많다', said: '만타', meaning: '多', wrong: ['만다', '만따'] },
      { written: '축하', said: '추카', meaning: '祝賀', wrong: ['추가', '추하'] },
      { written: '입학', said: '이팍', meaning: '入學', wrong: ['이박', '이학'] },
      { written: '백화점', said: '배콰점', meaning: '百貨公司', wrong: ['배과점', '배화점'] },
      { written: '삼각형', said: '삼가켱', meaning: '三角形', wrong: ['삼가경', '삼가형'] },
      { written: '그렇게', said: '그러케', meaning: '那樣地', wrong: ['그러게', '그렁게'] },
      { written: '못해요', said: '모태요', meaning: '不會做', wrong: ['모새요', '모해요'] },
      { written: '급행', said: '그팽', meaning: '急行', wrong: ['그뱅', '그행'] },
    ],
  },
  {
    id: 'nasal',
    title: '鼻音化',
    short: '收音 [ㄱ ㄷ ㅂ] 碰到 ㄴ ㅁ，變成 [ㅇ ㄴ ㅁ]',
    pattern: ['[ㄱ] + ㄴ ㅁ → [ㅇ]', '[ㄷ] + ㄴ ㅁ → [ㄴ]', '[ㅂ] + ㄴ ㅁ → [ㅁ]', 'ㅁ ㅇ + ㄹ → ㄹ 念 [ㄴ]'],
    explain:
      '後面是鼻音 ㄴ ㅁ，前面的收音也跟著變鼻音：ㄱ→ㅇ、ㄷ→ㄴ、ㅂ→ㅁ（發音位置不變，只是改從鼻子出氣）。另外 ㅁ ㅇ 後面的 ㄹ 會念成 ㄴ。',
    examples: [
      { written: '국물', said: '궁물', meaning: '湯', wrong: ['구물', '굼물'] },
      { written: '작년', said: '장년', meaning: '去年', wrong: ['자견', '잔년'] },
      { written: '한국말', said: '한궁말', meaning: '韓國話', wrong: ['한구말', '항궁말'] },
      { written: '거짓말', said: '거진말', meaning: '謊話', wrong: ['거짐말', '거지말'] },
      { written: '입니다', said: '임니다', meaning: '是', wrong: ['이비다', '인니다'] },
      { written: '합니다', said: '함니다', meaning: '做', wrong: ['하비다', '한니다'] },
      { written: '안녕하십니까', said: '안녕하심니까', meaning: '你好嗎（正式）', wrong: ['안녕하시비까', '안녕하신니까'] },
      { written: '십만', said: '심만', meaning: '十萬', wrong: ['시반', '신만'] },
      { written: '앞머리', said: '암머리', meaning: '瀏海', wrong: ['아버리', '압머리'] },
      { written: '종로', said: '종노', meaning: '鐘路', wrong: ['졸로', '종도'] },
      { written: '대통령', said: '대통녕', meaning: '總統', wrong: ['대톨령', '대동녕'] },
      { written: '심리', said: '심니', meaning: '心理', wrong: ['신니', '실리'] },
    ],
  },
  {
    id: 'liquid',
    title: '流音化',
    short: 'ㄴ 和 ㄹ 碰在一起，都念成 [ㄹㄹ]',
    pattern: ['ㄴ + ㄹ → [ㄹㄹ]', 'ㄹ + ㄴ → [ㄹㄹ]'],
    explain: 'ㄴ 遇到 ㄹ（不管誰前誰後），ㄴ 被 ㄹ 同化，兩個都念 ㄹ。',
    examples: [
      { written: '신라', said: '실라', meaning: '新羅', wrong: ['신나', '시라'] },
      { written: '신라면', said: '실라면', meaning: '辛拉麵', wrong: ['신나면', '시라면'] },
      { written: '연락', said: '열락', meaning: '聯絡', wrong: ['연낙', '여락'] },
      { written: '설날', said: '설랄', meaning: '春節', wrong: ['선날', '서날'] },
      { written: '한라산', said: '할라산', meaning: '漢拏山', wrong: ['한나산', '하라산'] },
      { written: '편리', said: '펼리', meaning: '便利', wrong: ['편니', '펴리'] },
      { written: '달님', said: '달림', meaning: '月亮（擬人）', wrong: ['단님', '다림'] },
      { written: '칼날', said: '칼랄', meaning: '刀刃', wrong: ['칸날', '카랄'] },
    ],
  },
  {
    id: 'palatal',
    title: '口蓋音化',
    short: '收音 ㄷ ㅌ 後面接 이，念成 [지] [치]',
    pattern: ['ㄷ + 이 → [지]', 'ㅌ + 이 → [치]'],
    explain:
      '本來應該連音成 디、티，但 ㅣ 讓舌頭往上顎靠，結果變成 지、치。只發生在後面是 이 的時候。',
    examples: [
      { written: '같이', said: '가치', meaning: '一起', wrong: ['가티', '가시'] },
      { written: '굳이', said: '구지', meaning: '何必', wrong: ['구디', '구시'] },
      { written: '해돋이', said: '해도지', meaning: '日出', wrong: ['해도디', '해도치'] },
      { written: '밭이', said: '바치', meaning: '田（+이）', wrong: ['바티', '바디'] },
      { written: '끝이', said: '끄치', meaning: '結束（+이）', wrong: ['끄티', '끄시'] },
      { written: '맏이', said: '마지', meaning: '老大（長子）', wrong: ['마디', '마치'] },
    ],
  },
  {
    id: 'hdrop',
    title: 'ㅎ 脫落',
    short: '收音 ㅎ 後面接母音（ㅇ 開頭），ㅎ 不念',
    pattern: ['ㅎ（ㄶ ㅀ）+ ㅇ → ㅎ 不發音'],
    explain:
      'ㅎ 收音後面接母音時直接消失，前面如果還有 ㄴ ㄹ 就照連音念過去。口語裡 전화 念成 [저놔] 也是 ㅎ 變弱的關係。',
    examples: [
      { written: '좋아요', said: '조아요', meaning: '好', wrong: ['조하요', '조타요'] },
      { written: '놓아요', said: '노아요', meaning: '放', wrong: ['노하요', '노타요'] },
      { written: '많이', said: '마니', meaning: '很多地', wrong: ['만히', '만치'] },
      { written: '싫어요', said: '시러요', meaning: '討厭', wrong: ['실허요', '실러요'] },
      { written: '괜찮아요', said: '괜차나요', meaning: '沒關係', wrong: ['괜찬하요', '괜차타요'] },
      { written: '넣어요', said: '너어요', meaning: '放進去', wrong: ['너허요', '너터요'] },
    ],
  },
]

export const PRON_RULE_BY_ID = new Map(PRON_RULES.map((r) => [r.id, r]))

/** 所有例子（產音檔用） */
export const allPronExamples = (): PronExample[] => PRON_RULES.flatMap((r) => r.examples)
