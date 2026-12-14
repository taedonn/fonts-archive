const tailwindConfig = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    fontFamily: {
      sans: ["Spoqa Han Sans Neo", "sans-serif"],
    },
    extend: {
      screens: {
        tlg: { max: "1024px" },
        tmd: { max: "768px" },
        tsm: { max: "640px" },
        txs: { max: "480px" },
      },
      animation: {
        "fade-in-from-top": "fade-in-from-top 0.2s 1 both",
        "fade-in-from-bottom": "fade-in-from-bottom 0.2s 1 both",
        "fade-in-time-out": "fade-in-time-out 1s 1 both",
        "skeleton-anim": "skeleton-anim 2s infinite",
        "infinite-pulse": "infinite-pulse 3s linear infinite",
        "hover-delay": "hover-delay 0.2s 0.4s 1 both ",
      },
      backgroundImage: {
        "gradient-light": "linear-gradient(90deg, #F9FAFD, #D4E1FD, #F9FAFD)",
        "gradient-dark": "linear-gradient(90deg, #2E3134, #3C4043, #2E3134)",
      },
      backgroundSize: {
        "gradient-size": "200% 100%",
      },
      keyframes: {
        "fade-in-from-top": {
          "0%": { opacity: "0", transform: "translateY(-12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-from-bottom": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-time-out": {
          "0%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "skeleton-anim": {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "0% center" },
        },
        "infinite-pulse": {
          "0%": {
            boxShadow:
              "0 0 0 0 rgba(240, 58, 57, 0.7),  0 0 0 0 rgba(240, 58, 57, 0.7)",
          },
          "40%": {
            boxShadow:
              "0 0 0 0.1875rem rgba(240, 58, 57, 0.0),  0 0 0 0 rgba(240, 58, 57, 0.7)",
          },
          "80%": {
            boxShadow:
              "0 0 0 0.1875rem rgba(240, 58, 57, 0.0),  0 0 0 0.1125rem rgba(240, 58, 57, 0)",
          },
          "100%": {
            boxShadow:
              "0 0 0 0 rgba(240, 58, 57, 0.0),  0 0 0 0.1125rem rgba(240, 58, 57, 0)",
          },
        },
        "hover-delay": {
          "0%": { opacity: "0", transform: "translateX(-50%) scale(0.5)" },
          "100%": { opacity: "1", transform: "translateX(-50%) scale(1)" },
        },
      },
      dropShadow: {
        default: "1px 2px 4px #97989C",
        dark: "1px 2px 4px #101010",
        none: "0 0 0 transparent",
      },
    },
  },
};

export default tailwindConfig;
