import { Box, Flex, Text, TextField } from "@radix-ui/themes";
import useCanvasStore from "../../stores/useCanvasStore";
import { useCanvasContext } from "../../canvas/hooks/useCanvasContext";
import { degreesToQuaternion } from "../../../library/hepper";

const TransformMenu = () => {
  const { editorService } = useCanvasContext();
  const setTransform = useCanvasStore((state) => state.setTransform);

  const { type, position, scale, uid, rotation, color, opacity } =
    useCanvasStore((state) => state.transform);

  const handleChangePosition = (val: number, field: "x" | "y" | "z") => {
    const isSelectOnly = editorService.current.isSelectOnly();
    if (!isSelectOnly) return;
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;
    const newPosition = position.clone();
    switch (field) {
      case "x":
        newPosition.setX(val);
        break;
      case "y":
        newPosition.setY(val);
        break;
      case "z":
        newPosition.setZ(val);
        break;
      default:
        break;
    }

    editorService.current.updatePosition(type, slot, newPosition);
    editorService.current.updatePivot(newPosition);
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  const handleChangeQuaternion = (val: number, field: "x" | "y" | "z") => {
    const isSelectOnly = editorService.current.isSelectOnly();
    if (!isSelectOnly) return;
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;

    const newRoation = rotation.clone();
    switch (field) {
      case "x":
        newRoation.setX(val);
        break;
      case "y":
        newRoation.setY(val);
        break;
      case "z":
        newRoation.setZ(val);
        break;
      default:
        break;
    }

    const newQuaternion = degreesToQuaternion(newRoation);
    editorService.current.updateQuaternion(type, slot, newQuaternion);
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  const handleChangeScale = (val: number, field: "x" | "y" | "z") => {
    const isSelectOnly = editorService.current.isSelectOnly();
    if (!isSelectOnly) return;
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;
    const newScale = scale.clone();
    switch (field) {
      case "x":
        newScale.setX(val);
        break;
      case "y":
        newScale.setY(val);
        break;
      case "z":
        newScale.setZ(val);
        break;
      default:
        break;
    }

    editorService.current.updateScale(type, slot, newScale);
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  const onChangeColor = (val: string) => {
    const isSelectOnly = editorService.current.isSelectOnly();
    if (!isSelectOnly) return;
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;
    editorService.current.updateColor(type, slot, val);
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  const onChangeOpacity = (val: number) => {
    console.log(val);
    const isSelectOnly = editorService.current.isSelectOnly();
    if (!isSelectOnly) return;
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;
    editorService.current.updateOpacity(type, slot, val);
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  return (
    <Box
      maxWidth="200px"
      className="absolute top-40 right-4 bg-white rounded p-2"
    >
      <Flex>
        <Text size={"2"} weight={"medium"}>
          Transform
        </Text>
      </Flex>

      <Flex className="flex-col gap-1">
        <Flex>
          <Text size={"1"}>Uid: {uid}</Text>
        </Flex>
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Position</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            value={position.x}
            onChange={(e) => handleChangePosition(Number(e.target.value), "x")}
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            value={position.y}
            onChange={(e) => handleChangePosition(Number(e.target.value), "y")}
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            value={position.z}
            onChange={(e) => handleChangePosition(Number(e.target.value), "z")}
          />
        </Flex>
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Rotation</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            step={1}
            value={rotation.x}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "x")
            }
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            step={1}
            value={rotation.y}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "y")
            }
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            step={1}
            value={rotation.z}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "z")
            }
          />
        </Flex>
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Scale</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            step={0.1}
            min={0}
            value={scale.x}
            onChange={(e) => handleChangeScale(Number(e.target.value), "x")}
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            step={0.1}
            min={0}
            value={scale.y}
            onChange={(e) => handleChangeScale(Number(e.target.value), "y")}
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            step={0.1}
            min={0}
            value={scale.z}
            onChange={(e) => handleChangeScale(Number(e.target.value), "z")}
          />
        </Flex>
        <Flex className="items-center gap-2">
          <Text size={"1"}>Opacity</Text>
          <TextField.Root
            size="1"
            max={1}
            type="number"
            step={0.1}
            min={0}
            value={opacity}
            onChange={(e) => onChangeOpacity(Number(e.target.value))}
          />
        </Flex>
        <Flex className="items-center gap-2">
          <Text size={"1"}>Color</Text>
          <input
            value={color}
            type="color"
            onChange={(e) => onChangeColor(e.target.value)}
          />
        </Flex>
      </Flex>
    </Box>
  );
};

export default TransformMenu;
