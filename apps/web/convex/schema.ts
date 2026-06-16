import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const LayerValidator = v.object({
  id: v.string(),
  type: v.union(v.literal('image'), v.literal('text'), v.literal('brush')),
  content: v.string(),
  visible: v.boolean(),
  locked: v.boolean(),
  opacity: v.number(),
  blendMode: v.union(v.literal('normal'), v.literal('multiply'), v.literal('screen'), v.literal('overlay')),
  position: v.object({ x: v.number(), y: v.number() }),
  scale: v.number(),
  rotation: v.number(),
});

export default defineSchema({
  designs: defineTable({
    title: v.string(),
    price: v.number(),
    color: v.string(),
    layers: v.array(LayerValidator),
    status: v.union(v.literal("draft"), v.literal("published")),
    creatorId: v.optional(v.string()),
  }),
});
