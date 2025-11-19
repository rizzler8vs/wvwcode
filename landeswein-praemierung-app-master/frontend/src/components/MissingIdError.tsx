import { XCircleIcon } from "@heroicons/react/20/solid";
import Button from "./Button";

interface MissingIdErrorProps {
  onReturnHome: () => void;
}

export default function MissingIdError({ onReturnHome }: MissingIdErrorProps) {
  return (
    <div className="rounded-md bg-red-50 p-4 dark:bg-red-500/15 dark:outline dark:outline-red-500/25">
      <div className="flex">
        <div className="shrink-0">
          <XCircleIcon aria-hidden="true" className="size-5 text-red-400" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
            Keine Prämierung ID angegeben
          </h3>
          <div className="mt-2 text-sm text-red-700 dark:text-red-200/80">
            <p className="mb-4">
              Es wurde keine gültige Prämierung ID in der URL gefunden.
            </p>
            <Button
              text="Zurück zur Startseite"
              onClick={onReturnHome}
              size="sm"
              className="text-sm font-medium"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
