import { z } from "zod";
import type { FormFieldItem } from "@/types/event";

const PHONE_REGEX = /^[+]?[0-9\s\-().]{7,20}$/;

export function buildDynamicRegistrationSchema(fields: FormFieldItem[]) {
  const answerShape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    if (!field.id) continue;
    const key = String(field.id);

    switch (field.type) {
      case "EMAIL": {
        let s = z.string();
        if (field.required) {
          s = s.min(1, `${field.label} is required`).email("Enter a valid email address");
        } else {
          answerShape[key] = s
            .optional()
            .refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email address");
          continue;
        }
        answerShape[key] = s;
        break;
      }

      case "PHONE": {
        let s = z.string();
        if (field.required) {
          s = s.min(1, `${field.label} is required`).regex(PHONE_REGEX, "Enter a valid phone number");
        } else {
          answerShape[key] = s
            .optional()
            .refine((v) => !v || PHONE_REGEX.test(v), "Enter a valid phone number");
          continue;
        }
        answerShape[key] = s;
        break;
      }

      case "NUMBER": {
        const minVal = field.validation?.min != null ? Number(field.validation.min) : undefined;
        const maxVal = field.validation?.max != null ? Number(field.validation.max) : undefined;
        answerShape[key] = z.string().superRefine((val, ctx) => {
          if (!val || val.trim() === "") {
            if (field.required) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${field.label} is required` });
            }
            return;
          }
          const num = Number(val);
          if (Number.isNaN(num)) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${field.label} must be a number` });
            return;
          }
          if (minVal !== undefined && !Number.isNaN(minVal) && num < minVal) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${field.label} must be at least ${minVal}` });
          }
          if (maxVal !== undefined && !Number.isNaN(maxVal) && num > maxVal) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${field.label} must be at most ${maxVal}` });
          }
        });
        break;
      }

      case "CHECKBOX": {
        if (field.options.length > 0) {
          let arr = z.array(z.string());
          if (field.required) {
            arr = arr.min(1, `Select at least one option for ${field.label}`);
          }
          answerShape[key] = arr.default([]);
        } else {
          answerShape[key] = field.required
            ? z.boolean().refine((v) => v === true, `${field.label} is required`)
            : z.boolean().default(false);
        }
        break;
      }

      case "DROPDOWN":
      case "RADIO": {
        answerShape[key] = z.string().superRefine((val, ctx) => {
          if (!val || val.trim() === "") {
            if (field.required) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${field.label} is required` });
            }
            return;
          }
          if (field.options.length > 0 && !field.options.includes(val)) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Select a valid option" });
          }
        });
        break;
      }

      default: {
        answerShape[key] = field.required
          ? z.string().min(1, `${field.label} is required`)
          : z.string().optional().default("");
      }
    }
  }

  return z.object({
    ticketCategoryId: z.string().min(1, "Please select a ticket category"),
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    answers: z.object(answerShape),
  });
}
