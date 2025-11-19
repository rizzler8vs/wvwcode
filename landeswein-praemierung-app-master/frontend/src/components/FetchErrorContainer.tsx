import { ProblemDetail } from "@/lib/problemDetail"; // Annahme: ProblemDetail ist korrekt definiert
import { FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { SerializedError } from "@reduxjs/toolkit/react";
import { XCircleIcon } from "@heroicons/react/20/solid";
import React from "react";

function isFetchBaseQueryError(
  error: FetchBaseQueryError | SerializedError
): error is FetchBaseQueryError {
  return (error as FetchBaseQueryError).status !== undefined;
}

function isSerializedError(
  error: FetchBaseQueryError | SerializedError
): error is SerializedError {
  return (error as SerializedError).message !== undefined;
}

export default function FetchErrorContainer({
  error,
}: {
  error: FetchBaseQueryError | SerializedError;
}) {
  let displayMessage: string = "Ein unerwarteter Fehler ist aufgetreten.";
  let displayTitle: string | null = null;

  if (isFetchBaseQueryError(error)) {
    if (typeof error.status === "number") {
      const problemDetail = error.data as ProblemDetail;

      displayTitle = problemDetail.title || `Fehler ${error.status}`;
      displayMessage =
        problemDetail.detail || `Die API meldet einen Fehler: ${error.status}`;
    } else {
      switch (error.status) {
        case "CUSTOM_ERROR":
          displayMessage = `Anwendungsfehler: ${
            error.error || "Details unbekannt."
          }`;
          displayTitle = "Benutzerdefinierter Fehler";
          break;
        case "FETCH_ERROR":
          displayMessage = `Verbindungsfehler: ${
            error.error || "Netzwerkproblem oder Server nicht erreichbar."
          }`;
          displayTitle = "Netzwerkfehler";
          break;
        case "PARSING_ERROR":
          displayMessage = `Datenfehler: ${
            error.error ||
            "Antwort des Servers konnte nicht verarbeitet werden."
          }`;
          displayTitle = "Parsing-Fehler";
          break;
        case "TIMEOUT_ERROR":
          displayMessage = `Zeitüberschreitung: ${
            error.error || "Server hat nicht rechtzeitig geantwortet."
          }`;
          displayTitle = "Timeout";
          break;
        default:
          displayMessage = `Ein unbekannter API-Fehler ist aufgetreten: Status ${error}.`;
          displayTitle = "Unbekannter API-Fehler";
          break;
      }
    }
  } else if (isSerializedError(error)) {
    displayMessage = `Interner Anwendungsfehler: ${
      error.message || "Details sind nicht verfügbar."
    }`;
    displayTitle = "Anwendungsfehler";
  } else {
    displayMessage = "Ein völlig unbekannter Fehler ist aufgetreten.";
    displayTitle = "Unbekannter Fehler";
  }

  return (
    <div className="rounded-md bg-red-50 p-4 dark:bg-red-500/15 dark:outline dark:outline-red-500/25">
      <div className="flex">
        <div className="shrink-0">
          <XCircleIcon aria-hidden="true" className="size-5 text-red-400" />
        </div>
        <div className="ml-3">
          {displayTitle && (
            <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
              {displayTitle}
            </h3>
          )}
          <div className="mt-2 text-sm text-red-700 dark:text-red-200/80">
            <p>{displayMessage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
