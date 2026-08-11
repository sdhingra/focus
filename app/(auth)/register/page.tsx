"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { registerUser, type RegisterState } from "@/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      type="submit"
      className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "Creating account…" : "Create account"}
    </button>
  );
}

const initialState: RegisterState = {};

export default function RegisterPage() {
  const [state, formAction] = useFormState(registerUser, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <form action={formAction} className="w-full max-w-sm space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Create your Focus account</h1>

        {state?.error && <p className="rounded-md bg-red-50 p-2 text-sm text-red-700">{state.error}</p>}

        <div>
          <label className="block text-xs text-gray-500">Name</label>
          <input name="name" className="w-full rounded-md border border-gray-300 px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Email</label>
          <input type="email" name="email" required className="w-full rounded-md border border-gray-300 px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Password (min 8 characters)</label>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            className="w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
        <SubmitButton />
        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
