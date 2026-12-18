import { m } from 'framer-motion'
import { Keycap, SceneBackground } from '../ChiaKeySvgPrimitives'
import { useI18n } from 'i18n'

// 依實際行為：組字區有「自動」時，橫向候選窗列出最多三個詞尾（取自 V2 詞庫的前三名），
// 預設標亮第一項，Tab 補入。按住 Shift 再按 Tab 則是往下一項切換。
const endings = [{ text: '化', x: 108, width: 52 }, { text: '駕駛', x: 164, width: 76 }, { text: '販賣機', x: 244, width: 98 }]
const loop = { duration: 5.6, repeat: Infinity }

const CompletionScene = () => {
  const { t } = useI18n()
  return (
  <svg viewBox="0 0 640 300" width="100%" role="img" aria-label={t('chiakeyPage.scenes.completion.ariaLabel')}>
    <SceneBackground title={t('chiakeyPage.scenes.completion.title')} />
    <text x="104" y="190" fontSize="30" fill="#241533">自動</text>
    <m.text x="164" y="190" fontSize="30" fill="#241533" animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop, times: [0, .5, .54, .96, 1] }}>化</m.text>
    <m.line x1="104" y1="200" y2="200" stroke="#8a2b9e" strokeWidth="3" strokeLinecap="round" animate={{ x2: [164, 164, 194, 194, 164] }} transition={{ ...loop, times: [0, .5, .54, .96, 1] }} />
    <m.g animate={{ opacity: [0, 1, 1, 0, 0] }} transition={{ ...loop, times: [0, .08, .5, .54, 1] }}>
      <rect x="98" y="80" width="254" height="62" rx="16" fill="#050505" stroke="#f2f2f2" strokeWidth="2.5" />
      <text x="112" y="97" fontSize="10" fill="#cfc6da">{t('chiakeyPage.scenes.completion.hint')}</text>
      {endings.map(({ text, x, width }, index) => (
        <g key={text}>
          {index === 0 && <rect x={x} y="104" width={width} height="30" rx="8" fill="url(#candidateHighlight)" />}
          <text x={x + width / 2} y="126" textAnchor="middle" fontSize="19" fontWeight="bold" fill="white">{text}</text>
        </g>
      ))}
    </m.g>
    <Keycap x={420} y={160} width={64} label="tab ⇥" active={false} />
    <text x="104" y="242" fontSize="12" fill="#7c6b90">{t('chiakeyPage.scenes.completion.note')}</text>
  </svg>
  )
}

export default CompletionScene
