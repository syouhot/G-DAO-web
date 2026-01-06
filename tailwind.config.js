/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#114D7E",
        secondary: "#4D9AE2",
        accent: "#FFA719",
        light: "#9FD1FF",
        background: "#F5F5F5",
        title: "rgba(17, 77, 126, 1)"
      },
      fontFamily: {
        sans: ["MiSans", "PingFang SC", "system-ui", "sans-serif"]
      }
    },
  },
  plugins: [],
}

