/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",   // 若是 Nuxt 改成 "./components/**/*.{vue,js,ts}" 等
  ],
  theme: { extend: {} },
  plugins: [],
}
