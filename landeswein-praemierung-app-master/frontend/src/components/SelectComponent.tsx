"use client";

import { useState } from "react";
import {
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { ChevronUpDownIcon } from "@heroicons/react/16/solid";
import { CheckIcon, ExclamationCircleIcon } from "@heroicons/react/20/solid";
import { UseFormRegisterReturn } from "react-hook-form";

export interface SelectOption {
  value: string;
  label: string;
}

type SelectType = {
  register?: UseFormRegisterReturn;
  error?: string;
  label: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

export default function SelectComponent({
  label,
  register,
  error,
  options,
  value,
  onChange,
  placeholder = "Bitte wählen...",
  disabled = false,
}: SelectType) {
  const [internalSelected, setInternalSelected] = useState<SelectOption | null>(
    value ? options.find((option) => option.value === value) || null : null
  );

  const selected = value
    ? options.find((option) => option.value === value) || null
    : internalSelected;

  const handleChange = (option: SelectOption | null) => {
    setInternalSelected(option);
    if (onChange) {
      onChange(option?.value || "");
    }
    // Für react-hook-form
    if (register?.onChange) {
      register.onChange({
        target: { value: option?.value || "", name: register.name },
      });
    }
  };

  // Container-Styling basierend auf Zustand
  const getButtonClasses = () => {
    const baseClasses =
      "grid w-full cursor-default grid-cols-1 rounded-md py-1.5 pr-2 pl-3 text-left outline-1 -outline-offset-1 sm:text-sm/6";

    if (error) {
      return `${baseClasses} bg-white text-red-900 outline-red-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-600 dark:bg-white/5 dark:text-red-400 dark:outline-red-500/50 dark:focus-visible:outline-red-400`;
    }

    if (disabled) {
      return `${baseClasses} bg-gray-50 text-gray-500 outline-gray-200 cursor-not-allowed dark:bg-white/10 dark:text-gray-500 dark:outline-white/5`;
    }

    return `${baseClasses} bg-white text-gray-900 outline-gray-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-600 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:focus-visible:outline-red-500`;
  };

  // Text-Styling für Placeholder
  const getTextClasses = () => {
    if (!selected) {
      if (error) {
        return "col-start-1 row-start-1 truncate pr-6 text-red-300 dark:text-red-400/70";
      }
      if (disabled) {
        return "col-start-1 row-start-1 truncate pr-6 text-gray-400 dark:text-gray-500";
      }
      return "col-start-1 row-start-1 truncate pr-6 text-gray-400 dark:text-gray-500";
    }

    if (error) {
      return "col-start-1 row-start-1 truncate pr-6 text-red-900 dark:text-red-400";
    }
    if (disabled) {
      return "col-start-1 row-start-1 truncate pr-6 text-gray-500 dark:text-gray-500";
    }
    return "col-start-1 row-start-1 truncate pr-6 text-gray-900 dark:text-white";
  };

  // Icon-Styling
  const getIconClasses = () => {
    if (error) {
      return "col-start-1 row-start-1 size-5 self-center justify-self-end text-red-500 sm:size-4 dark:text-red-400";
    }
    if (disabled) {
      return "col-start-1 row-start-1 size-5 self-center justify-self-end text-gray-400 sm:size-4 dark:text-gray-500";
    }
    return "col-start-1 row-start-1 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400";
  };

  return (
    <div>
      <Listbox value={selected} onChange={handleChange} disabled={disabled}>
        <Label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
          {label}
        </Label>
        <div className="relative mt-2">
          <ListboxButton className={getButtonClasses()}>
            <span className={getTextClasses()}>
              {selected ? selected.label : placeholder}
            </span>
            <div className="col-start-1 row-start-1 flex items-center justify-self-end">
              {error && (
                <ExclamationCircleIcon
                  aria-hidden="true"
                  className="size-5 text-red-500 mr-1 sm:size-4 dark:text-red-400"
                />
              )}
              <ChevronUpDownIcon
                aria-hidden="true"
                className={getIconClasses()}
              />
            </div>
          </ListboxButton>

          <ListboxOptions
            transition
            className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg outline-1 outline-black/5 data-leave:transition data-leave:duration-100 data-leave:ease-in data-closed:data-leave:opacity-0 sm:text-sm dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
          >
            {options.map((option) => (
              <ListboxOption
                key={option.value}
                value={option}
                className="group relative cursor-default py-2 pr-4 pl-8 text-gray-900 select-none data-focus:bg-red-600 data-focus:text-white data-focus:outline-hidden dark:text-white dark:data-focus:bg-red-500"
              >
                <span className="block truncate font-normal group-data-selected:font-semibold">
                  {option.label}
                </span>

                <span className="absolute inset-y-0 left-0 flex items-center pl-1.5 text-red-600 group-not-data-selected:hidden group-data-focus:text-white dark:text-red-400">
                  <CheckIcon aria-hidden="true" className="size-5" />
                </span>
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>
      </Listbox>

      {/* Hidden input für react-hook-form */}
      {register && (
        <input {...register} type="hidden" value={selected?.value || ""} />
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
