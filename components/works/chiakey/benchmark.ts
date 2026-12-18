// 全頁所有效能與正確率數字的唯一來源：換版重測時只改這個檔案。
//
// 正確率：Project Key 公開盲測集 1,629 句，注音連續輸入、不手動選字，整句全對才算。
//         ChiaKey 自行以同一份題目與計分方式測（1,486 句對，詞庫 2026.12.7）；
//         其他取自 Project Key 2026-12-11 公布的結果，BENCHMARK_URL 固定在當時的 README。
// 延遲、CPU、記憶體：2026-12-17 白天，同一台 MacBook Pro（Mac17,8，M5 Pro 18 核心、24 GB，
//         macOS 26.7.3 25G342），同樣 50 句（602 音節）逐鍵實測。
//         ChiaKey 與系統注音各一輪；其他兩輪，延遲與 CPU 取平均、記憶體取較高的一輪。
//
// 兩組數字的受測版本不同，version 分開記，更新數字時要一起改。
export const CHIAKEY_VERSION = '2.0.0-beta.4'
export const BENCHMARK_SENTENCES = '1,629'
export const BENCHMARK_URL = 'https://github.com/KoukeNeko/Project-Key/blob/b08f19daec5c82ff2f4020b615771d8ec3710150/README.md#選字正確率'

export type Metric = 'accuracy' | 'memory' | 'latency' | 'cpu'

export interface Entry {
  id: string
  // 官方資料載明以本機模型選字的輸入法；沒有把握的不標
  localModel?: boolean
  version: { accuracy: string; speed: string }
  accuracy: number // %
  memory: number // MB, 打字時的峰值
  latency: number // ms, p95：按下完成一個音節的鍵到畫面更新完成
  cpu: number // ms / syllable，已扣掉閒置用量
}

// 依正確率排序
export const ENTRIES: Entry[] = [
  { id: 'projectKey', localModel: true, version: { accuracy: '0.16.0 (models-2026-12-11)', speed: '0.19.1' }, accuracy: 93.0, memory: 35, latency: 45.1, cpu: 82.4 },
  { id: 'chiakey', version: { accuracy: CHIAKEY_VERSION, speed: CHIAKEY_VERSION }, accuracy: 91.2, memory: 10, latency: 6.0, cpu: 7.0 },
  { id: '0c', localModel: true, version: { accuracy: '0.2.17', speed: '0.9.1' }, accuracy: 90.9, memory: 128, latency: 41.3, cpu: 70.8 },
  { id: 'bopomola', localModel: true, version: { accuracy: '1.1.0', speed: '1.2.2' }, accuracy: 89.9, memory: 90, latency: 43.7, cpu: 66.0 },
  { id: 'system', version: { accuracy: 'macOS 27.3', speed: 'macOS 26.7.3' }, accuracy: 82.1, memory: 18, latency: 10.3, cpu: 8.9 },
  { id: 'vchewing', version: { accuracy: '5.1.4', speed: '5.1.5' }, accuracy: 64.6, memory: 31, latency: 8.4, cpu: 24.0 },
  { id: 'mcbopomofo', version: { accuracy: '3.1.1', speed: '3.1.1' }, accuracy: 64.1, memory: 13, latency: 5.8, cpu: 7.0 },
]

// 記憶體只量到整數，其他都留一位小數（6 要寫成 6.0）
export const format = (entry: Entry, metric: Metric) => (metric === 'memory' ? String(entry.memory) : entry[metric].toFixed(1))

export const CHIAKEY = ENTRIES.find(({ id }) => id === 'chiakey')!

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
