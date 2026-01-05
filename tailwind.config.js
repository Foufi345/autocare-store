/** @type {import('tailwindcss').Config} */
export default {
      darkMode: 'class',
      content: [
            "./index.html",
            "./src/**/*.{vue,js,ts,jsx,tsx}",
      ],
      theme: {
            extend: {
                  colors: {
                        // Yacine Autox brand colors from logo
                        primary: {
                              DEFAULT: '#E63946', // Red/Orange from logo
                              50: '#FDEBEC',
                              100: '#FBD7D9',
                              200: '#F7AFB3',
                              300: '#F3878D',
                              400: '#EF5F67',
                              500: '#E63946',
                              600: '#D81C2A',
                              700: '#A61520',
                              800: '#740F16',
                              900: '#42080D',
                        },
                        secondary: {
                              DEFAULT: '#A8A9AD', // Silver/Gray from logo
                              50: '#F7F7F8',
                              100: '#EFEFF0',
                              200: '#DFDFE1',
                              300: '#CFCFD2',
                              400: '#BFBFC3',
                              500: '#A8A9AD',
                              600: '#87888D',
                              700: '#66676B',
                              800: '#454649',
                              900: '#242527',
                        },
                        dark: {
                              DEFAULT: '#0F0F0F', // Main dark background
                              lighter: '#1A1A1A',
                              light: '#2A2A2A',
                        }
                  },
                  fontFamily: {
                        sans: ['Inter', 'system-ui', 'sans-serif'],
                        heading: ['Outfit', 'system-ui', 'sans-serif'],
                  },
                  boxShadow: {
                        'glow': '0 0 20px rgba(230, 57, 70, 0.5)',
                        'glow-sm': '0 0 10px rgba(230, 57, 70, 0.3)',
                  }
            },
      },
      plugins: [],
}
