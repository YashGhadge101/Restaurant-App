/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"], // enable dark mode with 'class'
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },

      // 🎨 Restaurant Theme Colors
      colors: {
        orange: "var(--Button)", 
        hoverOrange: "var(--hoverButtonColor)",

        // 🌞 Light Mode (default)
        background: "hsl(var(--background, 0 0% 100%))", // white
        foreground: "hsl(var(--foreground, 0 0% 10%))", // near black

        card: {
          DEFAULT: "hsl(var(--card, 0 0% 100%))",
          foreground: "hsl(var(--card-foreground, 0 0% 10%))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover, 0 0% 100%))",
          foreground: "hsl(var(--popover-foreground, 0 0% 10%))",
        },
        primary: {
          DEFAULT: "#ff6b00", // 🍊 Vibrant orange
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#ffd93d", // 🍋 Golden yellow
          foreground: "#1a1a1a",
        },
        accent: {
          DEFAULT: "#e63946", // 🍓 Red accent
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#f5f5f5",
          foreground: "#666666",
        },
        destructive: {
          DEFAULT: "#d62828",
          foreground: "#ffffff",
        },
        border: "#e5e5e5",
        input: "#e5e5e5",
        ring: "#ff6b00",

        // 🍕 Chart / Dashboard colors
        chart: {
          1: "#ff6b00",
          2: "#ffd93d",
          3: "#e63946",
          4: "#4caf50",
          5: "#1e88e5",
        },
      },

      // 🌙 Dark Mode Overrides
      dark: {
        background: "hsl(0 0% 10%)", // dark gray
        foreground: "hsl(0 0% 98%)", // white text

        card: {
          DEFAULT: "hsl(0 0% 15%)",
          foreground: "hsl(0 0% 98%)",
        },
        popover: {
          DEFAULT: "hsl(0 0% 15%)",
          foreground: "hsl(0 0% 98%)",
        },
        border: "hsl(0 0% 30%)",
        input: "hsl(0 0% 25%)",
      },

      // ✨ Fonts
      fontFamily: {
        heading: ["'Playfair Display'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },

      // 🎬 Animations
      keyframes: {
        wave: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "50%": { transform: "rotate(15deg)" },
        },
        fadeInUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        slideIn: {
          "0%": { opacity: 0, transform: "translateX(-30px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
      },
      animation: {
        "wave-left": "wave 1s ease-in-out infinite",
        "wave-right": "wave 1s ease-in-out infinite reverse",
        fadeInUp: "fadeInUp 0.8s ease-out forwards",
        scaleIn: "scaleIn 0.5s ease-out forwards",
        slideIn: "slideIn 0.7s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
