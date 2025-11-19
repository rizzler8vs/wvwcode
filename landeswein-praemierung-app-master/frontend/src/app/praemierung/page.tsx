"use client";

import { useSearchParams, useRouter } from "next/navigation";
import InvalidIdError from "@/components/InvalidIdError";
import MissingIdError from "@/components/MissingIdError";

export default function PraemierungPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");

  const numericId = id ? parseInt(id, 10) : null;
  const isValidId = numericId !== null && !isNaN(numericId) && numericId > 0;

  const handleReturnHome = () => {
    router.push("/");
  };

  if (!id) {
    return (
      <div className="flex items-center justify-center p-4 mt-20">
        <MissingIdError onReturnHome={handleReturnHome} />
      </div>
    );
  }

  if (!isValidId) {
    return (
      <div className="flex items-center justify-center p-4 mt-20">
        <InvalidIdError invalidId={id} onReturnHome={handleReturnHome} />
      </div>
    );
  }

  return (
    <div className="min-h-screen  py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Prämierung #{numericId}
        </h1>
        <div className=" rounded-lg shadow p-6">
          <p className="text-gray-600">
            Hier werden die Details der Prämierung mit ID {numericId} angezeigt.
          </p>
        </div>
      </div>
    </div>
  );
}
