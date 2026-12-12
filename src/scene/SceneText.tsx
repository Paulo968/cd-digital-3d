import type { ComponentProps } from 'react'
import { Text } from '@react-three/drei'
import font from '@fontsource/roboto/files/roboto-latin-400-normal.woff?url'

export function SceneText(props: ComponentProps<typeof Text>) {
  return <Text {...props} font={font} />
}
