"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Control, Controller, FieldErrors } from "react-hook-form";

interface FormDateTimePickerProps {
  label?: string;
  name: string;
  control: Control<any>;
  defaultValue?: Date | string;
  error?: FieldErrors;
  type?: "date" | "datetime";
}

export function FormDateTimePicker({
  label,
  name,
  control,
  defaultValue,
  error,
  type = "datetime",
}: FormDateTimePickerProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-xs text-gray-500">{label}</label>}
      <Controller
        control={control}
        name={name}
        defaultValue={defaultValue ? new Date(defaultValue) : undefined}
        render={({ field }) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !field.value && "text-muted-foreground",
                  error?.[name] && "border-red-500",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {field.value ? (
                  format(field.value, type === "datetime" ? "PPP HH:mm" : "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={field.value}
                onSelect={(date) => {
                  if (!date) {
                    field.onChange(null);
                    return;
                  }
                  const newDate = new Date(date);
                  // Preserve time if updating date
                  if (field.value && type === "datetime") {
                    newDate.setHours(field.value.getHours());
                    newDate.setMinutes(field.value.getMinutes());
                  }
                  field.onChange(newDate);
                }}
                initialFocus
              />
              {type === "datetime" && (
                <div className="p-3 border-t border-border">
                  <input
                    type="time"
                    className="w-full p-2 border rounded-md"
                    value={field.value ? format(field.value, "HH:mm") : ""}
                    onChange={(e) => {
                      const [hours, minutes] = e.target.value.split(":");
                      const newDate = new Date(field.value || new Date());
                      if (hours && minutes) {
                        newDate.setHours(parseInt(hours));
                        newDate.setMinutes(parseInt(minutes));
                        field.onChange(newDate);
                      }
                    }}
                  />
                </div>
              )}
            </PopoverContent>
          </Popover>
        )}
      />
      {error?.[name] && (
        <p className="text-xs text-red-500">
          {error[name]?.message?.toString()}
        </p>
      )}
    </div>
  );
}
