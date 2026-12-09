import { Mesh, type Material, type Texture } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import type { Track } from './maneki-3d'

/**
 * Maneki-neko baixado pronto: "Maneki neko", de Ramujiro (sketchfab.com/Ramzus), licença CC BY 4.0.
 * O arquivo foi comprimido (malha com meshopt, texturas em WebP) para carregar rápido.
 */
export default async function buildManekiModelo(track: Track) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const gltf = await loader.loadAsync('/hero/maneki.glb')
  gltf.scene.traverse((node) => {
    if (!(node instanceof Mesh)) return
    track(node.geometry)
    for (const material of [node.material].flat() as Material[]) {
      track(material)
      for (const value of Object.values(material)) if ((value as Texture)?.isTexture) track(value as Texture)
    }
  })
  // O modelo vem de costas e de lado; virado assim, começa a girar de frente.
  gltf.scene.rotation.y = 4.3
  return gltf.scene
}
