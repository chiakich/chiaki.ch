import { Box, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { INK, INK_SOFT } from './parts'

const Heading = styled.h3
const Text = styled.p

interface FeatureSceneProps {
  title: string
  description: string
  children: React.ReactNode
}

const FeatureScene = ({ title, description, children }: FeatureSceneProps) => (
  <MotionSection>
    <Box pt={4} style={{ borderTop: `2px solid ${INK}` }}>
      <Heading fontWeight="bold" fontSize={{ base: 'lg', md: 'xl' }} mb={4}>{title}</Heading>
      <Box aspectRatio="640 / 300" borderRadius="18px" overflow="hidden" backgroundColor="#dcd2ea">{children}</Box>
      <Text mt={4} fontSize="sm" lineHeight="1.95" style={{ color: INK_SOFT }}>{description}</Text>
    </Box>
  </MotionSection>
)

export default FeatureScene
