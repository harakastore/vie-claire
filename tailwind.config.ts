import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        status: {
          paid: "hsl(var(--status-paid))",
          "paid-bg": "hsl(var(--status-paid-bg))",
          partial: "hsl(var(--status-partial))",
          "partial-bg": "hsl(var(--status-partial-bg))",
          pending: "hsl(var(--status-pending))",
          "pending-bg": "hsl(var(--status-pending-bg))",
        },
        sector: {
          perso: "hsl(var(--sector-perso))",
          cabinet: "hsl(var(--sector-cabinet))",
        },
        board: {
          amber: {
            DEFAULT: "hsl(var(--board-amber))",
            foreground: "hsl(var(--board-amber-foreground))",
            soft: "hsl(var(--board-amber-soft))",
            border: "hsl(var(--board-amber-border))",
          },
          violet: {
            DEFAULT: "hsl(var(--board-violet))",
            foreground: "hsl(var(--board-violet-foreground))",
            soft: "hsl(var(--board-violet-soft))",
            border: "hsl(var(--board-violet-border))",
          },
          blue: {
            DEFAULT: "hsl(var(--board-blue))",
            foreground: "hsl(var(--board-blue-foreground))",
            soft: "hsl(var(--board-blue-soft))",
            border: "hsl(var(--board-blue-border))",
          },
          emerald: {
            DEFAULT: "hsl(var(--board-emerald))",
            foreground: "hsl(var(--board-emerald-foreground))",
            soft: "hsl(var(--board-emerald-soft))",
            border: "hsl(var(--board-emerald-border))",
          },
          rose: {
            DEFAULT: "hsl(var(--board-rose))",
            foreground: "hsl(var(--board-rose-foreground))",
            soft: "hsl(var(--board-rose-soft))",
            border: "hsl(var(--board-rose-border))",
          },
          teal: {
            DEFAULT: "hsl(var(--board-teal))",
            foreground: "hsl(var(--board-teal-foreground))",
            soft: "hsl(var(--board-teal-soft))",
            border: "hsl(var(--board-teal-border))",
          },
          orange: {
            DEFAULT: "hsl(var(--board-orange))",
            foreground: "hsl(var(--board-orange-foreground))",
            soft: "hsl(var(--board-orange-soft))",
            border: "hsl(var(--board-orange-border))",
          },
          indigo: {
            DEFAULT: "hsl(var(--board-indigo))",
            foreground: "hsl(var(--board-indigo-foreground))",
            soft: "hsl(var(--board-indigo-soft))",
            border: "hsl(var(--board-indigo-border))",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
