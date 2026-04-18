import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getKnowledgeDocs = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("knowledge")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .order("desc")
      .collect();
  },
});

export const getDoc = query({
  args: { docId: v.id("knowledge") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db.get(args.docId);
  },
});

export const createDoc = mutation({
  args: {
    appId: v.id("apps"),
    title: v.string(),
    content: v.string(),
    sourceUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return await ctx.db.insert("knowledge", {
      appId: args.appId,
      title: args.title,
      content: args.content,
      sourceUrl: args.sourceUrl,
      createdAt: Date.now(),
    });
  },
});

export const updateDoc = mutation({
  args: {
    docId: v.id("knowledge"),
    title: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    await ctx.db.patch(args.docId, {
      title: args.title,
      content: args.content,
    });
  },
});

export const deleteDoc = mutation({
  args: { docId: v.id("knowledge") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    await ctx.db.delete(args.docId);
  },
});
