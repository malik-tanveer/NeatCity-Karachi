import { z } from "zod";

export const WasteItemSchema = z
  .object({
    waste_name: z.string(),
    category: z.enum([
      "plastic",
      "paper",
      "cardboard",
      "glass",
      "metal",
      "organic",
      "electronic",
      "textile",
      "mixed_waste",
      "other",
      "unknown"
    ]),
    material_type: z.string(),
    recyclable: z.boolean(),
    recycling_classification: z.enum([
      "Recyclable",
      "Non-Recyclable",
      "Conditionally Recyclable"
    ]),
    disposal_guidance: z.string().min(1),
    condition: z.string(),
    confidence: z.number().min(0).max(1)
  })
  .superRefine((item, context) => {
    if (item.recyclable !== (item.recycling_classification === "Recyclable")) {
      context.addIssue({
        code: "custom",
        message: "recyclable must be true only for Recyclable classification.",
        path: ["recyclable"]
      });
    }
  });

export const WasteAnalysisSchema = z
  .object({
    image_status: z.enum(["waste_detected", "no_waste_detected"]),
    items: z.array(WasteItemSchema),
    summary: z.string()
  })
  .superRefine((analysis, context) => {
    if (analysis.image_status === "no_waste_detected" && analysis.items.length > 0) {
      context.addIssue({
        code: "custom",
        message: "No-waste analyses cannot contain detected items.",
        path: ["items"]
      });
    }
    if (analysis.image_status === "waste_detected" && analysis.items.length === 0) {
      context.addIssue({
        code: "custom",
        message: "Waste analyses must contain at least one detected item.",
        path: ["items"]
      });
    }
  });

export type WasteAnalysis = z.infer<typeof WasteAnalysisSchema>;
