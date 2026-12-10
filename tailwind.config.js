export default {
  content: ["./index.html", "./src/**/*.{js,jsx}", "./Context/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--color-paper)",
        shade: "var(--color-shade)",
        ink: {
          DEFAULT: "var(--color-ink)",
          soft: "var(--color-ink-soft)",
          muted: "var(--color-ink-muted)",
        },
        rule: {
          DEFAULT: "var(--color-rule)",
          strong: "var(--color-rule-strong)",
        },
        brand: {
          DEFAULT: "var(--color-brand)",
          hover: "var(--color-brand-hover)",
          tint: "var(--color-brand-tint)",
        },
        link: "var(--color-link)",
        agree: {
          DEFAULT: "var(--color-agree)",
          tint: "var(--color-agree-tint)",
          ink: "var(--color-agree-ink)",
        },
        disagree: {
          DEFAULT: "var(--color-disagree)",
          hover: "var(--color-disagree-hover)",
          tint: "var(--color-disagree-tint)",
          ink: "var(--color-disagree-ink)",
        },
      },
      fontFamily: {
        serif: ['"Source Serif 4"', "Georgia", "Times New Roman", "serif"],
        sans: [
          '"Source Sans 3"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      fontSize: {
        meta: ["0.8125rem", { lineHeight: "1.25rem" }],
      },
      borderRadius: {
        DEFAULT: "2px",
      },
      maxWidth: {
        page: "76rem",
        measure: "68ch",
      },
      boxShadow: {
        menu: "0 6px 20px rgba(18, 18, 18, 0.14)",
      },
    },
  },
  plugins: [],
};
