
export function validateTrackingNumber(value) {
  if (typeof value !== "string" || !value.trim()) {
    return {
      valid: false,
      status: 400,
      message: "Please enter a tracking number.",
    };
  }

  const trackingNumber = value.trim();

  if (trackingNumber.length > 100) {
    return {
      valid: false,
      status: 400,
      message: "Tracking number is too long.",
    };
  }

  return {
    valid: true,
    value: trackingNumber,
  };
}

export function validateCarrierFields(
  carrier,
  carrierFields = {},
  options = {}
) {
  if (!carrier) {
    return { valid: true };
  }

  const requirements =
    carrier.capabilities?.tracking?.requirements || [];

  for (const requirement of requirements) {
    // Featured-courier selections resolve to a catalog variant
    // server-side (e.g. GLS -> gls-de) and the tracking bar has no
    // extra-field inputs for featured picks, so a missing required
    // field must not hard-fail the lookup: the adapter/provider
    // chain still runs and may answer without it. Catalog picks
    // keep strict validation. A field that IS supplied is always
    // validated below.
    if (requirement.required === false) {
      continue;
    }

    if (options.optionalRequirements === true) {
      const supplied =
        typeof carrierFields[requirement.field] === "string" &&
        carrierFields[requirement.field].trim();

      if (!supplied) {
        continue;
      }
    }

    const fieldName = requirement.field;

    if (!fieldName || typeof fieldName !== "string") {
      continue;
    }

    const fieldValue =
      typeof carrierFields[fieldName] === "string"
        ? carrierFields[fieldName].trim()
        : "";

    const fieldInfo = {
      field: fieldName,
      label: requirement.label || fieldName,
      type: requirement.type || "text",
      help: requirement.help || "",
      pattern: requirement.pattern || "",
      maxLength: requirement.maxLength || null,
      inputMode: requirement.inputMode || "text",
      autoComplete: requirement.autoComplete || "off",
    };

    if (!fieldValue) {
      return {
        valid: false,
        status: 400,
        message: `${fieldInfo.label} is required for ${carrier.name}.`,
        requiredField: fieldInfo,
      };
    }

    if (
      requirement.maxLength &&
      fieldValue.length > requirement.maxLength
    ) {
      return {
        valid: false,
        status: 400,
        message: `${fieldInfo.label} is too long.`,
        requiredField: fieldInfo,
      };
    }

    if (requirement.pattern) {
      try {
        const pattern = new RegExp(requirement.pattern);

        if (!pattern.test(fieldValue)) {
          return {
            valid: false,
            status: 400,
            message: `Please enter a valid ${fieldInfo.label.toLowerCase()}.`,
            requiredField: fieldInfo,
          };
        }
      } catch {
        // Invalid catalog patterns should not crash tracking.
        console.error("Invalid carrier requirement pattern:", {
          carrier: carrier.id,
          field: fieldName,
        });
      }
    }
  }

  return { valid: true };
}
