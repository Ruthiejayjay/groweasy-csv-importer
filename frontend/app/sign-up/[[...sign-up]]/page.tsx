import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          RowCraft
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Create an account to start cleaning and saving lead imports
        </p>
      </div>
      <SignUp />
    </main>
  );
}
