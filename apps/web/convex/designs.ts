import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { LayerValidator } from "./schema";

export const save = mutation({
  args: {
    design: v.object({
      id: v.optional(v.string()), // ID might not exist yet
      title: v.string(),
      price: v.number(),
      color: v.string(),
      layers: v.array(LayerValidator),
      status: v.union(v.literal("draft"), v.literal("published")),
      creatorId: v.optional(v.string()),
    })
  },
  handler: async (ctx, args) => {
    // If we had a real ID, we might update. For this dummy, we just insert.
    const newId = await ctx.db.insert("designs", {
      title: args.design.title,
      price: args.design.price,
      color: args.design.color,
      layers: args.design.layers,
      status: args.design.status,
      creatorId: args.design.creatorId
    });
    return newId;
  },
});

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("designs")
      .filter((q) => q.eq(q.field("status"), "published"))
      .order("desc")
      .take(50);
  },
});
