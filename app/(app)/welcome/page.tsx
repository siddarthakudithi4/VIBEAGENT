"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { PlusCircle, GitBranch } from "lucide-react";

export default function WelcomePage() {
  const { user } = useUser();

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-heading font-medium text-gray-900 mb-3">
            Welcome{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="text-gray-500 font-body text-base">
            What would you like to do?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/new-app" className="group">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 hover:shadow-md hover:border-gray-200 transition-all cursor-pointer h-full flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <PlusCircle className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-lg font-heading font-medium text-gray-900 mb-2">
                Create new app
              </h2>
              <p className="text-sm text-gray-500 font-body">
                Start from scratch and set up your app planning workspace
              </p>
            </div>
          </Link>

          <div className="relative group">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 opacity-50 cursor-not-allowed h-full flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-5">
                <GitBranch className="w-7 h-7 text-gray-400" />
              </div>
              <h2 className="text-lg font-heading font-medium text-gray-900 mb-2">
                Import from GitHub
              </h2>
              <p className="text-sm text-gray-500 font-body">
                Import an existing codebase from a GitHub repository
              </p>
            </div>
            <span className="absolute top-4 right-4 bg-gray-900 text-white text-xs font-body px-2.5 py-1 rounded-full">
              Coming soon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
