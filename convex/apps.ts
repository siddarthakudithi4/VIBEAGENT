import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createApp = mutation({
  args: {
    name: v.string(),
    type: v.union(
      v.literal("web"),
      v.literal("mobile"),
      v.literal("desktop")
    ),
    stack: v.object({
      builder: v.array(v.string()),
      frontend: v.array(v.string()),
      backend: v.array(v.string()),
      database: v.array(v.string()),
      authentication: v.array(v.string()),
      apis: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return await ctx.db.insert("apps", {
      userId: identity.subject,
      name: args.name,
      type: args.type,
      stack: args.stack,
      createdAt: Date.now(),
    });
  },
});

export const getUserApps = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("apps")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
  },
});

export const getApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const app = await ctx.db.get(args.appId);
    if (!app || app.userId !== identity.subject) return null;
    return app;
  },
});

export const updateStack = mutation({
  args: {
    appId: v.id("apps"),
    stack: v.object({
      builder: v.array(v.string()),
      frontend: v.array(v.string()),
      backend: v.array(v.string()),
      database: v.array(v.string()),
      authentication: v.array(v.string()),
      apis: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const app = await ctx.db.get(args.appId);
    if (!app || app.userId !== identity.subject) throw new Error("Unauthorized");
    await ctx.db.patch(args.appId, { stack: args.stack });
  },
});
