import { Schema } from "effect";

export const BlendMode = Schema.Literal("normal", "multiply", "screen", "overlay");
export const LayerType = Schema.Literal("image", "text", "brush");
export const DesignStatus = Schema.Literal("draft", "published");

export class Point2D extends Schema.Class<Point2D>("Point2D")({
  x: Schema.Number,
  y: Schema.Number,
}) {}

export class Layer extends Schema.Class<Layer>("Layer")({
  id: Schema.String,
  type: LayerType,
  content: Schema.String,
  visible: Schema.Boolean,
  locked: Schema.Boolean,
  opacity: Schema.Number,
  blendMode: BlendMode,
  position: Point2D,
  scale: Schema.Number,
  rotation: Schema.Number,
}) {}

export class Design extends Schema.Class<Design>("Design")({
  id: Schema.optionalWith(Schema.String, { exact: true }),
  title: Schema.String,
  price: Schema.Number,
  color: Schema.String,
  layers: Schema.Array(Layer),
  status: DesignStatus,
  creatorId: Schema.optionalWith(Schema.String, { exact: true }),
}) {}
