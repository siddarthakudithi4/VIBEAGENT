import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  apps: defineTable({
    userId: v.string(),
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
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),

  prd: defineTable({
    appId: v.id("apps"),
    content: v.string(),
    updatedAt: v.number(),
  }).index("by_appId", ["appId"]),

  knowledge: defineTable({
    appId: v.id("apps"),
    title: v.string(),
    content: v.string(),
    sourceUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_appId", ["appId"]),

  releases: defineTable({
    appId: v.id("apps"),
    name: v.string(),
    order: v.number(),
    createdAt: v.number(),
  }).index("by_appId", ["appId"]),

  features: defineTable({
    appId: v.id("apps"),
    releaseId: v.id("releases"),
    name: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("planned"),
      v.literal("in_progress"),
      v.literal("done")
    ),
    order: v.number(),
    createdAt: v.number(),
  })
    .index("by_appId", ["appId"])
    .index("by_releaseId", ["releaseId"]),

  chatMessages: defineTable({
    appId: v.id("apps"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_appId", ["appId"]),
});
