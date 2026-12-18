// 全頁所有效能與正確率數字的唯一來源：換版重測時只改這個檔案。
//
// 正確率與記憶體：Project Key（PK）公開的盲測，三組測試集共 5,700 句，逐鍵打完整句、中途不選字。
//   其他輸入法取自 PK 公布的結果（M1 Pro、macOS 27.3），BENCHMARK_URL 是固定 commit 的總表。
//   ChiaKey 2.0.0 是 2026-12-18 用 PK 的公開工具自測：正確率 5,700 句；記憶體在 M5 Pro、
//   macOS 26.7.3 上跑 300 句取峰值。抽查 300 句，安裝版與組字核心的輸出完全相同。
// 速度（2026-12-18）：同一份 50 句，取自 PK 公開的測試句。
//   Mac：MacBook Pro M5 Pro、macOS 26.7.3，照作者的打字節奏打 50 句加 2 句暖身（1,947 鍵），
//        每套一輪；延遲與跳字都出自這一批。
//   Windows：ASUS VivoBook S13（i7-8565U、16 GB）、Windows 11 Pro build 26300。
//        延遲：50 句、602 音節，鍵距 30 ms，每打完一個字等畫面靜止，兩輪合併；含測試程式約 6 ms。
//        跳字：照真人節奏打的那一批，每套一輪。
//   Mac 與 Windows 條件不同，數字不能互相比較。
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
  latency: number // ms，p95：按下聲調鍵到畫面不再變動
  jumps: number // 每 100 音節：字出現後、沒有按鍵卻被改掉的次數
}

export const SPEED: Record<Platform, SpeedEntry[]> = {
  mac: [
    { id: 'chiakey', latency: 7.0, jumps: 0.3 },
    { id: 'mcbopomofo', latency: 7.5, jumps: 0 },
    { id: 'vchewing', latency: 7.8, jumps: 0 },
    { id: 'system', latency: 12.2, jumps: 0 },
    { id: '0c', latency: 43.5, jumps: 0 },
    { id: 'projectKey', latency: 48.0, jumps: 21.3 },
    { id: 'bopomola', latency: 49.8, jumps: 20.3 },
  ],
  windows: [
    { id: 'chiakey', latency: 20.9, jumps: 0 },
    { id: 'msime', latency: 22.9, jumps: 0 },
    { id: 'chewing', latency: 24.0, jumps: 0.2 },
    { id: 'qiqi', latency: 32.2, jumps: 0 },
    { id: 'projectKey', latency: 66.8, jumps: 20.9 },
    { id: 'bopomola', latency: 94.4, jumps: 17.9 },
  ],
}

// 受測版本：正確率與記憶體一欄、Mac 速度一欄、Windows 速度一欄；沒測的留 null。
// 0c 在 PK 報告寫 0.2.19，測速那台 Mac 上顯示 0.9.1，無法確認是否同一版，分開記。
export const VERSIONS: { id: string; accuracy: string | null; mac: string | null; windows: string | null }[] = [
  { id: 'chiakey', accuracy: CHIAKEY_VERSION, mac: CHIAKEY_VERSION, windows: CHIAKEY_VERSION },
  { id: 'projectKey', accuracy: '0.19.3', mac: '0.19.5', windows: '0.19.4' },
  { id: 'bopomola', accuracy: '1.2.2', mac: '1.2.2', windows: '1.2.2' },
  { id: '0c', accuracy: '0.2.19', mac: '0.9.1', windows: null },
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

// 首屏、引擎段落與常見問題用的 ChiaKey 數字；延遲取 Mac
export const CHIAKEY = { ...own(ENTRIES), latency: own(SPEED.mac).latency }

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
