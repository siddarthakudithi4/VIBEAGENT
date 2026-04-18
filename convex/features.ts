import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getFeaturesByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("features")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .collect();
  },
});

export const getFeaturesByRelease = query({
  args: { releaseId: v.id("releases") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("features")
      .withIndex("by_releaseId", (q) => q.eq("releaseId", args.releaseId))
      .collect();
  },
});

export const createFeature = mutation({
  args: {
    appId: v.id("apps"),
    releaseId: v.id("releases"),
    name: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("planned"),
      v.literal("in_progress"),
      v.literal("done")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("features")
      .withIndex("by_releaseId", (q) => q.eq("releaseId", args.releaseId))
      .collect();
    return await ctx.db.insert("features", {
      appId: args.appId,
      releaseId: args.releaseId,
      name: args.name,
      description: args.description,
      status: args.status,
      order: existing.length,
      createdAt: Date.now(),
    });
  },
});

export const updateFeature = mutation({
  args: {
    featureId: v.id("features"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("planned"),
        v.literal("in_progress"),
        v.literal("done")
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const { featureId, ...fields } = args;
    const updates = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined)
    );
    await ctx.db.patch(featureId, updates);
  },
});

export const moveFeature = mutation({
  args: {
    featureId: v.id("features"),
    newReleaseId: v.id("releases"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    await ctx.db.patch(args.featureId, {
      releaseId: args.newReleaseId,
      order: args.newOrder,
    });
  },
});

export const deleteFeature = mutation({
  args: { featureId: v.id("features") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    await ctx.db.delete(args.featureId);
  },
});
