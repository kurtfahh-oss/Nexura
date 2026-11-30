import { fabric } from './fabric';
import type { TemplateElement } from './types';

type FabricObject = fabric.Object;

export function elementToFabric(el: TemplateElement): FabricObject | null {
  const common: Partial<FabricObject> = {
    left: el.left ?? 0,
    top: el.top ?? 0,
    angle: el.angle ?? 0,
    opacity: el.opacity ?? 1,
  };

  switch (el.type) {
    case 'rect': {
      if (el.fill === 'transparent') {
        return new fabric.Rect({
          ...(common as object),
          width: el.width ?? 100,
          height: el.height ?? 100,
          fill: 'transparent',
          stroke: el.stroke,
          strokeWidth: el.strokeWidth ?? 1,
        } as object) as FabricObject;
      }
      return new fabric.Rect({
        ...(common as object),
        width: el.width ?? 100,
        height: el.height ?? 100,
        fill: el.fill ?? '#cccccc',
      } as object) as FabricObject;
    }
    case 'circle': {
      const r = el.radius ?? 50;
      return new fabric.Circle({
        ...(common as object),
        radius: r,
        fill: el.fill ?? '#cccccc',
      } as object) as FabricObject;
    }
    case 'line': {
      return new fabric.Line(
        [el.x1 ?? 0, el.y1 ?? 0, el.x2 ?? 100, el.y2 ?? 100],
        { stroke: el.stroke ?? '#000000', strokeWidth: el.strokeWidth ?? 2, ...(common as object) } as object
      ) as FabricObject;
    }
    case 'text': {
      return new fabric.IText(el.text ?? 'Text', {
        ...(common as object),
        fontSize: el.fontSize ?? 24,
        fontFamily: el.fontFamily ?? 'Inter',
        fontWeight: el.fontWeight ?? '400',
        fill: el.fill ?? '#18181d',
        textAlign: el.textAlign ?? 'left',
        width: el.width,
      } as object) as FabricObject;
    }
    default:
      return null;
  }
}

export function buildFabricFromObjects(
  canvas: fabric.Canvas,
  objects: TemplateElement[]
): FabricObject[] {
  const added: FabricObject[] = [];
  objects.forEach((el) => {
    const obj = elementToFabric(el);
    if (obj) {
      canvas.add(obj);
      added.push(obj);
    }
  });
  canvas.renderAll();
  return added;
}
