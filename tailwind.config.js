/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/**/*.html",
    "./public/js/**/*.js",
    "./src/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        blush: {
          50: "#FFF8F7",
          100: "#FDECEF",
          200: "#F9D8DF",
          300: "#F2BCC8",
          400: "#E896A8",
          500: "#D7748A"
        },
        cream: {
          50: "#FFFEFC",
          100: "#FDF8F2",
          200: "#F6EDE1",
          300: "#ECE0CE"
        },
        rosegold: {
          100: "#F5E6E1",
          200: "#E6C7BC",
          300: "#D4A394",
          400: "#B76E79",
          500: "#9E5763",
          600: "#82424E"
        },
        plum: {
          700: "#4A2E35",
          800: "#352026",
          900: "#241519"
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(183, 110, 121, 0.16)",
        luxe: "0 20px 50px -20px rgba(74, 46, 53, 0.22)"
      }
    }
  },
  plugins: []
};
