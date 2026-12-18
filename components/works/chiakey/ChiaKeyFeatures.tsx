import type { ComponentType } from 'react'
import { Grid } from 'styled-system/jsx'
import { useI18n } from 'i18n'
import FeatureScene from './FeatureScene'
import { Section } from './parts'
import AddPhraseScene from './scenes/AddPhraseScene'
import CompletionScene from './scenes/CompletionScene'
import ConversionScene from './scenes/ConversionScene'
import EnginesScene from './scenes/EnginesScene'
import LearningScene from './scenes/LearningScene'
import SymbolTableScene from './scenes/SymbolTableScene'

const SCENES: [string, ComponentType][] = [
  ['completion', CompletionScene],
  ['learning', LearningScene],
  ['addPhrase', AddPhraseScene],
  ['symbols', SymbolTableScene],
  ['conversion', ConversionScene],
  ['engines', EnginesScene],
]

const ChiaKeyFeatures = () => {
  const { t } = useI18n()

  return (
    <Section id="features" index="04" title="FEATURES" sub={t('chiakeyPage.features.title')} lead={t('chiakeyPage.features.description')} light>
      <Grid columns={{ base: 1, md: 2 }} columnGap={10} rowGap={{ base: 12, md: 16 }}>
        {SCENES.map(([id, Scene]) => (
          <FeatureScene key={id} title={t(`chiakeyPage.features.items.${id}.title`)} description={t(`chiakeyPage.features.items.${id}.description`)}>
            <Scene />
          </FeatureScene>
        ))}
      </Grid>
    </Section>
  )
}

export default ChiaKeyFeatures
