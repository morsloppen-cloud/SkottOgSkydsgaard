/** @type {import('tailwindcss').Config} */
module.exports = {
    // Keep a tap on a touch screen from leaving an element stuck in its hover style
    future: { hoverOnlyWhenSupported: true },
    content: [
        "./src/**/*.{html,ts}",
    ],
    theme: {
        extend: {
            colors: {
                'mukko-black': '#0a0a0a',
                'mukko-white': '#f5f5f5',
                'mukko-gray': '#888888',
            },
            fontFamily: {
                'sans': ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
