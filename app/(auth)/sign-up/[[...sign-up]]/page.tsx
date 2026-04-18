import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface-subtle">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-heading font-medium text-gray-900 mb-2">
          VibeAgent
        </h1>
        <p className="text-gray-500 font-body text-sm">
          Plan and ship your apps faster
        </p>
      </div>
      <SignUp />
    </div>
  );
}
