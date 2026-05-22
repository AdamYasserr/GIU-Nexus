/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],

  theme: {
    extend: {
      colors: {
        // PRIMARY BRAND
        primary: "#2563EB",
        primaryHover: "#1D4ED8",
        primaryLight: "#DBEAFE",

        // NEUTRALS
        background: "#F8FAFC",
        surface: "#FFFFFF",
        border: "#E2E8F0",
        divider: "#CBD5E1",

        // TEXT
        textPrimary: "#0F172A",
        textSecondary: "#475569",
        muted: "#94A3B8",

        // AI CATEGORY BADGES
        frontendBg: "#DCFCE7",
        frontendText: "#166534",

        backendBg: "#DBEAFE",
        backendText: "#1D4ED8",

        aimlBg: "#F3E8FF",
        aimlText: "#7E22CE",

        devopsBg: "#CCFBF1",
        devopsText: "#0F766E",

        dataBg: "#FED7AA",
        dataText: "#C2410C",

        otherBg: "#F1F5F9",
        otherText: "#475569",

        // STATUS
        successBg: "#DCFCE7",
        successText: "#166534",

        errorBg: "#FEE2E2",
        errorText: "#991B1B",

        warningBg: "#FEF3C7",
        warningText: "#92400E",
      },

      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        xxl: "48px",
      },

      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        pill: "999px",
      },

      boxShadow: {
        card: "0 2px 8px rgba(0,0,0,0.05)",
        hover: "0 8px 24px rgba(0,0,0,0.08)",
      },

      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },

      fontSize: {
        hero: "48px",
        page: "32px",
        section: "24px",
        card: "20px",
        body: "16px",
        small: "14px",
      },
    },
  },

  plugins: [],
};