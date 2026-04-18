import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getChatMessages = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .order("asc")
      .collect();
  },
});

export const addChatMessage = mutation({
  args: {
    appId: v.id("apps"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return await ctx.db.insert("chatMessages", {
      appId: args.appId,
      role: args.role,
      content: args.content,
      createdAt: Date.now(),
    });
  },
});

export const clearChatHistory = mutation({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_appId", (q) => q.eq("appId", args.appId))
      .collect();
    await Promise.all(messages.map((m) => ctx.db.delete(m._id)));
  },
});
