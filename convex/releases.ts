import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getReleases = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("releases")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .collect();
  },
});

export const createRelease = mutation({
  args: { appId: v.id("apps"), name: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("releases")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .collect();
    return await ctx.db.insert("releases", {
      appId: args.appId,
      name: args.name,
      order: existing.length,
      createdAt: Date.now(),
    });
  },
});

export const deleteRelease = mutation({
  args: { releaseId: v.id("releases") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    await ctx.db.delete(args.releaseId);
  },
});
