// 全頁所有效能與正確率數字的唯一來源：換版重測時只改這個檔案。
//
// 正確率與記憶體：Project Key（PK）公開的盲測，三組測試集共 5,700 句，逐鍵打完整句、中途不選字。
//   其他輸入法取自 PK 公布的結果（M1 Pro、macOS 27.3），BENCHMARK_URL 是固定 commit 的總表。
//   ChiaKey 2.0.0 是 2026-12-18 用 PK 的公開工具自測：正確率 5,700 句；記憶體在 M5 Pro、
//   macOS 26.7.3 上跑 300 句取峰值。抽查 300 句，安裝版與組字核心的輸出完全相同。
// 速度（2026-12-18）：同一份 50 句，取自 PK 公開的測試句，照作者的打字節奏送鍵。
//   Mac：MacBook Pro M5 Pro、macOS 26.7.3，50 句加 2 句暖身（1,947 鍵），每套一輪。
//   Windows：ASUS VivoBook S13（i7-8565U、16 GB）、Windows 11 Pro build 26300，每套 602 個聲調鍵。
//   兩項分開記：首次出字 p95（按鍵到第一個字出現）、出字後改寫（沒有新按鍵時已顯示的字被改掉，每 100 字）。
//   數字含測試程式本身的開銷。Mac 與 Windows 條件不同，數字不能互相比較。
// 打字節奏檔來自作者本人的打字紀錄，不公開。
export const CHIAKEY_VERSION = '2.0.0'
export const BENCHMARK_SENTENCES = '5,700'
export const BENCHMARK_URL = 'https://github.com/KoukeNeko/Project-Key/blob/d95d60895aa84bb95a6268908f072b28eed75be3/docs/benchmark.md'
export const BENCHMARK_REPORT_URL = 'https://github.com/KoukeNeko/Project-Key/blob/f4c06bbae5e843502067c3d521b2f323c786e5b6/reports/fair-2026-12/mac-c/README.md'

export type Platform = 'mac' | 'windows'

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
}

// 出字與最終結果分開呈現，不合成一個「延遲」：有些輸入法先出字、再依上下文改寫前面的字，
// 舊的「到畫面不再變動」把改寫前的時間也算成延遲，對這類設計不公平。0c 依作者決定不列。
export const SPEED: Record<Platform, SpeedEntry[]> = {
  mac: [
    { id: 'bopomola', display: 6.6, rewrites: 20.3 },
    { id: 'chiakey', display: 7.0, rewrites: 0.3 },
    { id: 'mcbopomofo', display: 7.5, rewrites: 0 },
    { id: 'vchewing', display: 7.8, rewrites: 0 },
    { id: 'system', display: 12.3, rewrites: 0 },
    { id: 'projectKey', display: 24.3, rewrites: 21.3 },
  ],
  windows: [
    { id: 'bopomola', display: 11.7, rewrites: 17.9 },
    { id: 'chiakey', display: 15.3, rewrites: 0 },
    { id: 'msime', display: 17.0, rewrites: 0 },
    { id: 'projectKey', display: 32.2, rewrites: 20.9 },
    { id: 'chewing', display: 33.6, rewrites: 0.2 },
    { id: 'qiqi', display: 33.6, rewrites: 0 },
  ],
}

// 改寫發生在按鍵後多久（Mac，中位數–p95，ms）
export const REWRITE_DELAY = { bopomola: '41–57', projectKey: '32–71' }

// 受測版本：正確率與記憶體一欄、Mac 速度一欄、Windows 速度一欄；沒測的留 null。
export const VERSIONS: { id: string; accuracy: string | null; mac: string | null; windows: string | null }[] = [
  { id: 'chiakey', accuracy: CHIAKEY_VERSION, mac: CHIAKEY_VERSION, windows: CHIAKEY_VERSION },
  { id: 'projectKey', accuracy: '0.19.3', mac: '0.19.5', windows: '0.19.4' },
  { id: 'bopomola', accuracy: '1.2.2', mac: '1.2.2', windows: '1.2.2' },
  { id: '0c', accuracy: '0.2.19', mac: null, windows: null },
  { id: 'system', accuracy: 'macOS 27.3', mac: 'macOS 26.7.3', windows: null },
  { id: 'vchewing', accuracy: '5.1.5', mac: '5.1.5', windows: null },
  { id: 'mcbopomofo', accuracy: '3.1.1', mac: '3.1.1', windows: null },
  { id: 'msime', accuracy: null, mac: null, windows: 'Windows 11 (26300)' },
  { id: 'chewing', accuracy: null, mac: null, windows: '26.12.764' },
  { id: 'qiqi', accuracy: null, mac: null, windows: '1.5.3' },
]

// 所有數字都留一位小數（7 要寫成 7.0）
export const format = (value: number) => value.toFixed(1)

const own = <T extends { id: string }>(list: T[]) => list.find(({ id }) => id === 'chiakey')!

// 首屏與引擎段落用的 ChiaKey 數字；出字速度取 Mac 的首次出字 p95
export const CHIAKEY = { ...own(ENTRIES), latency: own(SPEED.mac).display }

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
