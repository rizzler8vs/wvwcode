import { ExclamationCircleIcon } from "@heroicons/react/16/solid";
import React, { InputHTMLAttributes } from "react";
import { UseFormRegisterReturn } from "react-hook-form";

type InputType = InputHTMLAttributes<HTMLInputElement> & {
  register?: UseFormRegisterReturn;
  error?: string;
  label: string;
  prefix?: string;
  suffix?: string;
};

export default function InputComponent({
  label,
  register,
  error,
  prefix,
  suffix,
  disabled,
  ...props
}: InputType) {
  const getContainerClasses = () => {
    const baseClasses =
      "flex items-center rounded-md bg-white px-3 outline-1 -outline-offset-1";

    if (error) {
      return `${baseClasses} outline-red-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-red-600 dark:bg-white/5 dark:outline-red-500/50 dark:focus-within:outline-red-400`;
    }

    if (disabled) {
      return `${baseClasses} outline-gray-200 bg-gray-50 dark:bg-white/10 dark:outline-white/5`;
    }

    return `${baseClasses} outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-red-600 dark:bg-white/5 dark:outline-white/10 dark:focus-within:outline-red-500`;
  };

  const getInputClasses = () => {
    const baseClasses =
      "block min-w-0 grow py-1.5 pr-3 pl-1 text-base focus:outline-none sm:text-sm/6";

    if (error) {
      return `${baseClasses} bg-white text-red-900 placeholder:text-red-300 dark:bg-transparent dark:text-red-400 dark:placeholder:text-red-400/70`;
    }

    if (disabled) {
      return `${baseClasses} bg-gray-50 text-gray-500 placeholder:text-gray-400 cursor-not-allowed dark:bg-transparent dark:text-gray-500 dark:placeholder:text-gray-500`;
    }

    return `${baseClasses} bg-white text-gray-900 placeholder:text-gray-400 dark:bg-transparent dark:text-white dark:placeholder:text-gray-500`;
  };

  const getTextClasses = () => {
    if (error) {
      return "shrink-0 text-base text-red-500 select-none sm:text-sm/6 dark:text-red-400";
    }

    if (disabled) {
      return "shrink-0 text-base text-gray-400 select-none sm:text-sm/6 dark:text-gray-500";
    }

    return "shrink-0 text-base text-gray-500 select-none sm:text-sm/6 dark:text-gray-400";
  };

  return (
    <div>
      <label
        htmlFor={props.id}
        className="block text-sm/6 font-medium text-gray-900 dark:text-white"
      >
        {label}
      </label>
      <div className="mt-2">
        <div className={getContainerClasses()}>
          {prefix && <div className={getTextClasses()}>{prefix}</div>}
          <input
            {...props}
            {...register}
            disabled={disabled}
            className={getInputClasses()}
          />
          {suffix && <div className={getTextClasses()}>{suffix}</div>}
          {error && (
            <ExclamationCircleIcon
              aria-hidden="true"
              className="shrink-0 ml-2 size-5 text-red-500 sm:size-4 dark:text-red-400"
            />
          )}
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
