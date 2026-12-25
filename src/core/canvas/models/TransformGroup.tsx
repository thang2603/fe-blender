import { TransformControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { useCanvasContext } from "../hooks/useCanvasContext";
import useCanvasStore from "../../stores/useCanvasStore";
import { quaternionToDegrees } from "../utils/helper";
import { Object3D } from "three";
import type { TransformControlsMode } from "three/examples/jsm/Addons.js";

const KEY_MODE: Record<string, TransformControlsMode> = {
  Q: "translate",
  W: "rotate",
  E: "scale",
};

const TransformGroup = () => {
  const { editorService } = useCanvasContext();
  const [mode, setMode] = useState<TransformControlsMode>("translate");
  const setTransform = useCanvasStore((state) => state.setTransform);
  const transform = useCanvasStore((state) => state.transform);
  const ref = useRef<Object3D>(null!);
  const handleStart = () => {
    // transformRef.current.begin(
    //   instancesRef.current as InstancedMesh2[],
    //   instanceEditorRef.current,
    //   pivotRef.current,
    // );
    // editorService.current.beginTransform();
  };

  const handleChange = () => {
    // transformRef.current.updateFromPivot(mode, pivotRef.current);
  };

  const handleEnd = () => {
    // transformRef.current.end(pivotRef.current);
    // const trs = instanceEditorRef.current.getTrsByUid(
    //   transform.type,
    //   instancesRef.current,
    //   transform.id,
    // );
    // if (!trs) return;
    // setTransform({
    //   ...transform,
    //   position: trs.position.clone(),
    //   quaternion: trs.quaternion.clone(),
    //   scale: trs.scale.clone(),
    //   rotation: quaternionToDegrees(trs.quaternion.clone()),
    //   color: "#0000000",
    //   opacity: 1,
    // });
  };

  // useEffect(() => {
  //   const onKeyDown = (event: KeyboardEvent) => {
  //     const t = event.target as HTMLElement;
  //     if (
  //       t.tagName === "INPUT" ||
  //       t.tagName === "TEXTAREA" ||
  //       t.isContentEditable
  //     )
  //       return;
  //     if (event.ctrlKey || event.metaKey || event.altKey) return;
  //     if (transformRef.current.isActive()) return; // không đổi mode khi đang kéo

  //     const next = KEY_MODE[event.key.toUpperCase()];
  //     if (next) setMode(next);
  //   };
  //   window.addEventListener("keydown", onKeyDown);
  //   return () => window.removeEventListener("keydown", onKeyDown);
  // }, [transformRef]);

  useEffect(() => {
    if (!ref.current) return;
    const pivot = ref.current;
    editorService.current.setPivot(pivot);
  }, [editorService]);

  return (
    <>
      <object3D ref={ref} position={[0, 0, 0]} />
      <TransformControls
        object={ref}
        mode={mode}
        space={mode === "scale" ? "local" : "world"}
        onMouseDown={handleStart}
        onObjectChange={handleChange}
        onMouseUp={handleEnd}
      />
    </>
  );
};

export default TransformGroup;
