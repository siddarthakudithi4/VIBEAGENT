import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getPrd = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db
      .query("prd")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .first();
  },
});

export const upsertPrd = mutation({
  args: { appId: v.id("apps"), content: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("prd")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        content: args.content,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("prd", {
        appId: args.appId,
        content: args.content,
        updatedAt: Date.now(),
      });
    }
  },
});
