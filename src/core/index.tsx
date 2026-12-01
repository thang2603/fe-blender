import CanvasMain from "./canvas/CanvasMain";
import { CanvasProvider } from "./canvas/context/CanvasContext";
import ListObject from "./components/object";
import TransformMenu from "./components/transform/TransformMenu";

const Editor = () => {
  return (
    <CanvasProvider>
      <div className="relative">
        <CanvasMain />
        <ListObject />
        <TransformMenu />
      </div>
    </CanvasProvider>
  );
};

export default Editor;
