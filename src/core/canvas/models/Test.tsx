import { useGLTF } from "@react-three/drei";
import { InstancedMesh2 } from "@three.ez/instanced-mesh";
import { useEffect, useMemo, useRef } from "react";
import { Vector3, type BufferGeometry, type Material } from "three";
import { MeshService } from "../../../library/services/mesh.service";
import "./extend";
import { INIT_POSITION, INIT_QUATERNION, INIT_SCALE } from "../constants/data";
import type { InstanceType } from "../../../library/types/instance.type";
import type { ThreeEvent } from "@react-three/fiber";
const CAPACITY = 100;
let mesh: MeshService;
export const Test = () => {
  const ref = useRef<InstancedMesh2>(null!);
  const { meshes, materials } = useGLTF(`/models/cube.glb`);

  const scene = useMemo(() => {
    if (!meshes || !materials) return null;
    const geometry = Object.values(meshes).find((m) => m.isMesh)?.geometry as
      | BufferGeometry
      | undefined;
    const material = Object.values(materials).find((m) => m.isMaterial) as
      | Material
      | undefined;
    if (!geometry || !material) return null;
    return { geometry, material };
  }, [meshes, materials]);

  const args = useMemo(
    () =>
      scene
        ? ([
            scene.geometry.clone(),
            scene.material.clone(),
            { capacity: CAPACITY },
          ] as ConstructorParameters<typeof InstancedMesh2>)
        : null,
    [scene],
  );
  useEffect(() => {
    mesh = new MeshService(ref.current);
    const instances: InstanceType[] = [
      {
        uid: "test",
        position: INIT_POSITION,
        quaternion: INIT_QUATERNION,
        scale: INIT_SCALE,
        opacity: 0.4,
      },
    ];
    mesh.add(instances);
  }, []);

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    const slot = event.instanceId;
    if (slot === undefined) return;
    const pos = new Vector3(0, 2, 4);
    mesh.updatePosition(slot, pos);
  };
  if (!args) return null;

  return <instancedMesh2 args={args} ref={ref} onClick={onClick} />;
};
