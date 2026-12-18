// 全頁所有效能與正確率數字的唯一來源：換版重測時只改這個檔案。
//
// 正確率與記憶體：Project Key（PK）公開的盲測，三組測試集共 5,700 句，逐鍵打完整句、中途不選字。
//   其他輸入法取自 PK 公布的結果（M1 Pro、macOS 27.3），BENCHMARK_URL 是固定 commit 的總表。
//   ChiaKey 2.0.0 是 2026-12-18 用 PK 的公開工具自測：正確率 5,700 句；記憶體在 M5 Pro、
//   macOS 26.7.3 上跑 300 句取峰值。抽查 300 句，安裝版與組字核心的輸出完全相同。
// 速度（2026-12-18）：MacBook Pro M5 Pro、macOS 26.7.3，取 PK 公開測試句中的 50 句加 2 句暖身
//   （1,947 鍵），照作者的打字節奏送鍵，每套一輪。Windows 的結果作者決定先不放上網站。
//   兩項分開記：第一次出字 p95（按鍵到第一個字出現）、改字（沒有新按鍵時已顯示的字被改掉，每 100 字）。
//   數字含測試程式本身的開銷。
// 打字節奏檔來自作者本人的打字紀錄，不公開。
export const CHIAKEY_VERSION = '2.0.0'
export const BENCHMARK_SENTENCES = '5,700'
export const BENCHMARK_URL = 'https://github.com/KoukeNeko/Project-Key/blob/d95d60895aa84bb95a6268908f072b28eed75be3/docs/benchmark.md'
export const BENCHMARK_REPORT_URL = 'https://github.com/KoukeNeko/Project-Key/blob/f4c06bbae5e843502067c3d521b2f323c786e5b6/reports/fair-2026-12/mac-c/README.md'

// 官方資料載明以本機模型選字的輸入法；沒有把握的不標
const LOCAL_MODEL = new Set(['projectKey', 'bopomola', '0c'])
export const usesLocalModel = (id: string) => LOCAL_MODEL.has(id)

export interface Entry {
  id: string
  accuracy: number // %，整句全對
  memory: number // MB，footprint 峰值
}

// 依正確率排序
export const ENTRIES: Entry[] = [
  { id: 'projectKey', accuracy: 88.4, memory: 28.1 },
  { id: 'bopomola', accuracy: 85.4, memory: 243.3 },
  { id: '0c', accuracy: 84.1, memory: 280.9 },
  { id: 'chiakey', accuracy: 83.8, memory: 7.8 },
  { id: 'system', accuracy: 74.9, memory: 22.4 },
  { id: 'vchewing', accuracy: 54.0, memory: 58.4 },
  { id: 'mcbopomofo', accuracy: 52.2, memory: 13.7 },
]

export interface SpeedEntry {
  id: string
  display: number // ms，p95：按下聲調鍵到第一個字出現在畫面上
  rewrites: number // 每 100 字：沒有新按鍵時，已顯示的字又被改掉的次數
  settle?: [number, number] // ms，從（最後一個）按鍵起算，字自己改成最終結果的時間（中位數、p95）
}

// 出字與最終結果分開呈現，不合成一個「延遲」：有些輸入法先出字、再依上下文改寫前面的字，
// 舊的「到畫面不再變動」把改寫前的時間也算成延遲，對這類設計不公平。0c 依作者決定不列。
export const SPEED: SpeedEntry[] = [
  { id: 'bopomola', display: 6.6, rewrites: 20.3, settle: [41, 57] },
  { id: 'chiakey', display: 7.0, rewrites: 0.3 },
  { id: 'mcbopomofo', display: 7.5, rewrites: 0 },
  { id: 'vchewing', display: 7.8, rewrites: 0 },
  { id: 'system', display: 12.3, rewrites: 0 },
  { id: 'projectKey', display: 24.3, rewrites: 21.3, settle: [32, 71] },
]

// 受測版本：正確率與記憶體一欄、速度一欄；沒測的留 null。
export const VERSIONS: { id: string; accuracy: string; speed: string | null }[] = [
  { id: 'chiakey', accuracy: CHIAKEY_VERSION, speed: CHIAKEY_VERSION },
  { id: 'projectKey', accuracy: '0.19.3', speed: '0.19.5' },
  { id: 'bopomola', accuracy: '1.2.2', speed: '1.2.2' },
  { id: '0c', accuracy: '0.2.19', speed: null },
  { id: 'system', accuracy: 'macOS 27.3', speed: 'macOS 26.7.3' },
  { id: 'vchewing', accuracy: '5.1.5', speed: '5.1.5' },
  { id: 'mcbopomofo', accuracy: '3.1.1', speed: '3.1.1' },
]

// 所有數字都留一位小數（7 要寫成 7.0）
export const format = (value: number) => value.toFixed(1)

const own = <T extends { id: string }>(list: T[]) => list.find(({ id }) => id === 'chiakey')!

// 首屏與引擎段落用的 ChiaKey 數字；出字速度取 Mac 的首次出字 p95
export const CHIAKEY = { ...own(ENTRIES), latency: own(SPEED).display }

// 詞庫規模，取自 ChiaKey-Lexicon-V2 2026.12.7 各檔案檔頭與建置紀錄
export const LEXICON = {
  entries: 386320,
  bigrams: 26206753,
  trigrams: 2973064,
  charPairs: 3104000,
}

// t() 沒有插值，文案裡的 {key} 在這裡代換
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match))
