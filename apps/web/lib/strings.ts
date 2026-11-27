// i18n-ready string table. Only "en" shipped Phase A.
// Replace with next-intl keys in Phase B.

export const strings = {
  hero: {
    title: "How many boxes fit in a 20ft container?",
    subtitle: "Free · No signup · 3D preview",
  },
  form: {
    boxDimensions: {
      cm: "Box L × W × H (cm)",
      in: "Box L × W × H (in)",
    },
    quantity: "Quantity",
    container: "Container",
    calculate: "Calculate",
    calculating: "Calculating…",
    tryAgain: "Try again",
    unitsAriaLabel: "Switch between centimetres and inches",
  },
  container: {
    "20ft_standard": "20ft standard",
    "40ft_standard": "40ft standard",
    "40ft_hc": "40ft high cube",
    "40ft_reefer": "40ft reefer",
    "40ft_open_top": "40ft open top",
  },
  result: {
    fitted: "Fitted",
    didntFit: "Didn't fit",
    utilization: "Utilization",
    boxTooLarge: "Box too large for this container",
  },
  share: {
    label: "Share this plan",
    success: "Link copied",
  },
  errors: {
    dimensionOutOfRange: "Dimensions must be greater than 0",
    quantityOutOfRange: "Quantity must be between 1 and 100,000",
    calculationFailed: "Couldn't calculate. Retry.",
    somethingWrong: "Something went wrong. Try again in a moment.",
    rateLimited: "Too many requests. Please slow down.",
  },
  threeDFallback: "3D view requires WebGL. Your browser does not support it.",
  waitlist: {
    heading: "Unlimited plans + save + PDF export",
    body: "Join the waitlist — we'll email when the paid app launches.",
    inputPlaceholder: "Email address",
    cta: "Join waitlist",
    success: "You're in.",
  },
} as const;
