import { m } from 'framer-motion'
import { SceneBackground, SvgCandidateMenu } from '../ChiaKeySvgPrimitives'
import { useI18n } from 'i18n'

// 依實際行為：選字連同前文一起記下來，相同前文再打一次時直接用選過的字。
// 「我們在做」是 V2 引擎的預設結果，候選順序取自 V2 的單字順序表。
const LearningScene = () => {
  const { t } = useI18n()
  return (
  <svg viewBox="0 0 640 300" width="100%" role="img" aria-label={t('chiakeyPage.scenes.learning.ariaLabel')}>
    <SceneBackground title={t('chiakeyPage.scenes.learning.title')} />
    <text x="70" y="92" fontSize="13" fill="#7c6b90">{t('chiakeyPage.scenes.learning.first')}</text>
    <text x="70" y="136" fontSize="26" fill="#241533">我們在做</text>
    <line x1="70" y1="145" x2="174" y2="145" stroke="#8a2b9e" strokeWidth="3" strokeLinecap="round" />
    <g transform="translate(196 78) scale(.82)">
      <SvgCandidateMenu items={['在', '再', '載', '儎']} x={0} y={0} page="1/3" highlightIndex={1} animated={false} />
    </g>
    <m.g animate={{ opacity: [0, 0, 1, 1] }} transition={{ duration: 6, repeat: Infinity, times: [0, .4, .55, 1] }}>
      <path d="M380 162 H416" stroke="#8a2b9e" strokeWidth="3" strokeLinecap="round" />
      <path d="M408 154 L420 162 L408 170" fill="none" stroke="#8a2b9e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <text x="444" y="130" fontSize="13" fill="#7c6b90">{t('chiakeyPage.scenes.learning.next')}</text>
      <text x="444" y="172" fontSize="26" fill="#241533">我們<tspan fill="#8a2b9e" fontWeight="bold">再</tspan>做</text>
      <line x1="444" y1="181" x2="548" y2="181" stroke="#8a2b9e" strokeWidth="3" strokeLinecap="round" />
    </m.g>
  </svg>
  )
}

export default LearningScene
