"use client";

import Layout from "@/components/Layout";
import ListContainer from "@/components/ListContainer";
import Praemierung from "@/components/Praemierung";
import Button from "@/components/Button";
import { PraemierungItem } from "@/lib/PraemierungItem";
import { useRouter } from "next/navigation";
import { InformationCircleIcon } from "@heroicons/react/20/solid";

const items: PraemierungItem[] = [
  { id: 1, name: "Test 2025 (Schaumwein) Weisswein" },
  { id: 2, name: "Test 2025 (Schaumwein) Weisswein" },
  { id: 3, name: "Test 2025 (Schaumwein) Weisswein" },
];

export default function PraemierungenPage() {
  const router = useRouter();

  const handleCreatePraemierung = () => {
    router.push("/praemierung/create");
  };

  return (
    <Layout title="Meine Prämierungen">
      {/* Information Banner mit Button */}
      <div className="mb-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Wein für die nächste Prämierung anmelden
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Melden Sie Ihren Wein für die kommende Landesweinprämierung an.
              Die Anmeldung ist bis zum Stichtag möglich.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Button
              text="Wein anmelden"
              size="lg"
              onClick={handleCreatePraemierung}
              className="whitespace-nowrap"
            />
          </div>
        </div>
      </div>

      {/* Prämierungen Liste oder Info-Nachricht */}
      {items.length > 0 ? (
        <ListContainer>
          {items.map((item) => {
            return <Praemierung key={item.id} item={item} />;
          })}
        </ListContainer>
      ) : (
        <div className="rounded-md bg-blue-50 p-4 dark:bg-blue-500/10 dark:outline dark:outline-blue-500/20">
          <div className="flex">
            <div className="shrink-0">
              <InformationCircleIcon
                aria-hidden="true"
                className="size-5 text-blue-400"
              />
            </div>
            <div className="ml-3 flex-1 md:flex md:justify-between">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Sie haben noch keine Prämierungen angemeldet. Erstellen Sie Ihre
                erste Weinanmeldung für die kommende Prämierung.
              </p>
              <p className="mt-3 text-sm md:mt-0 md:ml-6">
                <button
                  onClick={handleCreatePraemierung}
                  className="font-medium whitespace-nowrap text-blue-700 hover:text-blue-600 dark:text-blue-300 dark:hover:text-blue-200"
                >
                  Jetzt anmelden
                  <span aria-hidden="true"> &rarr;</span>
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
