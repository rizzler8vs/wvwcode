import { PraemierungItem } from "@/lib/PraemierungItem";
import { InformationCircleIcon } from "@heroicons/react/16/solid";
import Link from "next/link";

export default function Praemierung({ item }: { item: PraemierungItem }) {
  return (
    <Link
      href={`/praemierung?id=${item.id}`}
      className="overflow-hidden flex transition ease-in hover:scale-105 active:scale-100 justify-between items-center bg-white px-4 py-4 shadow-sm sm:rounded-md sm:px-6 dark:bg-gray-800/50 dark:shadow-none dark:outline dark:-outline-offset-1 dark:outline-white/10"
    >
      <div>
        <p>{item.name}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {item.id} {item.name}
        </p>
      </div>
      <div>
        <InformationCircleIcon
          aria-hidden="true"
          className="size-6 self-center justify-self-end text-blue-500 dark:text-blue-400"
        />
      </div>
    </Link>
  );
}
