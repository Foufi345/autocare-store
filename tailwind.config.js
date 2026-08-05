/** @type {import('tailwindcss').Config} */
export default {
      darkMode: 'class',
      content: [
            "./index.html",
            "./src/**/*.{vue,js,ts,jsx,tsx}",
      ],
      theme: {
            extend: {
                  transitionTimingFunction: {
                        'out-smooth': 'var(--ease-out-smooth)',
                  },
                  transitionDuration: {
                        '400': 'var(--duration-400)',
                        '600': 'var(--duration-600)',
                        '800': 'var(--duration-800)',
                  },
                  colors: {
                        // Yacine Lubrifiants brand colors
                        primary: {
                              DEFAULT: '#FFB800',
                              50: '#FFF8E6',
                              100: '#FFEDCC',
                              200: '#FFD999',
                              300: '#FFC666',
                              400: '#FFB800',
                              500: '#E6A600',
                              600: '#B38100',
                              700: '#805C00',
                              800: '#4D3700',
                              900: '#1A1200',
                        },
                        secondary: {
                              DEFAULT: '#C0C0C0', // Metallic Silver placeholder
                              50: '#F8F9FA',
                              100: '#F1F3F5',
                              200: '#E9ECEF',
                              300: '#DEE2E6',
                              400: '#CED4DA',
                              500: '#ADB5BD',
                              600: '#868E96',
                              700: '#495057',
                              800: '#343A40',
                              900: '#212529',
                        },
                        dark: {
                              DEFAULT: '#0A0B0D', // Main dark background
                              lighter: '#141519',
                              light: '#1C1D21',
                        }
                  },
                  fontFamily: {
                        sans: ['Inter', 'IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
                        heading: ['Outfit', 'Tajawal', 'system-ui', 'sans-serif'],
                  },
                  boxShadow: {
                        'glow': '0 0 20px rgba(255, 184, 0, 0.5)',
                        'glow-sm': '0 0 10px rgba(255, 184, 0, 0.3)',
                  }
            },
      },
      plugins: [],
}
