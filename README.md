# Talent Navigator

{
  "project_name": "Myway Technical Consultants Website",

  "style": {
    "theme": "Premium global recruitment consultancy",
    "colors": {
      "primary": "#ff7a00",
      "secondary": "#0077b6",
      "accent": "#00b4d8",
      "text": "#111111",
      "background": "#ffffff"
    },
    "ui_style": "Glassmorphism + soft shadows + gradient overlays",
    "animations": "Smooth scroll, fade-in, hover lift effects"
  },

  "branding": {
    "logo": "Use uploaded logo",
    "tagline": "Delivering the Right Talent, Globally"
  },

  "global_features": [
    "Sticky navbar",
    "Mobile responsive",
    "SEO optimized",
    "Fast loading",
    "Floating WhatsApp button"
  ],

  "floating_elements": [
    {
      "type": "whatsapp_button",
      "position": "bottom-right",
      "style": "rounded green icon with pulse animation",
      "action": "https://wa.me/917982514551",
      "tooltip": "Chat with us on WhatsApp"
    }
  ],

  "pages": [

    {
      "name": "Home",
      "sections": [

        {
          "type": "hero",
          "content": {
            "headline": "Your Global Recruitment Partner",
            "subheadline": "Hiring across PAN India & Middle East | IT & Non-IT | Mid to Senior Level Experts",
            "cta_primary": "Hire Talent",
            "cta_secondary": "Submit Resume"
          },
          "design": "Include animated airplane + world map (India to UAE route), orange-blue gradient overlay"
        },

        {
          "type": "about_preview",
          "content": "We provide end-to-end manpower solutions across industries, helping organizations find the right talent efficiently with a strong database and expert screening process."
        },

        {
          "type": "industries",
          "layout": "icon_grid",
          "items": [
            "IT & Software",
            "Manufacturing",
            "Pharmaceutical",
            "Aviation",
            "BFSI & NBFC",
            "Building Materials",
            "Lighting Industry",
            "Engineering & Infrastructure"
          ]
        },

        {
          "type": "services",
          "items": [
            "Executive Search",
            "Permanent Hiring",
            "Contract Staffing",
            "International Recruitment (UAE & Middle East)",
            "Bulk Hiring Solutions"
          ]
        },

        {
          "type": "partners_clients",
          "title": "Our Clients & Hiring Partners",
          "style": "linkedin-inspired corporate section",
          "description": "Trusted by startups, SMEs, and multinational companies across industries.",
          "layout": "logo_slider + grid",

          "items": [
            {
              "name": "IT Companies",
              "description": "Serving startups to enterprise-level tech firms"
            },
            {
              "name": "Manufacturing Units",
              "description": "Providing skilled workforce for industrial growth"
            },
            {
              "name": "Pharma & Healthcare",
              "description": "Hiring critical talent across medical sectors"
            },
            {
              "name": "BFSI & NBFC",
              "description": "Supporting financial institutions with top professionals"
            },
            {
              "name": "Middle East Clients",
              "description": "Recruitment support for UAE & Gulf companies"
            }
          ],

          "design_notes": [
            "Use grayscale logos with color on hover",
            "Auto-scrolling slider like LinkedIn company showcase",
            "Add subtle trust badges"
          ]
        },

        {
          "type": "cta_banner",
          "content": "We don’t just fill positions — we build careers and organizations."
        }

      ]
    },

    {
      "name": "Careers",
      "sections": [
        {
          "type": "form",
          "title": "Submit Your Profile",
          "fields": [
            "Full Name",
            "Location",
            "Years of Experience",
            "Industry",
            "Upload Resume"
          ],
          "button_text": "Submit Resume",

          "after_submit": {
            "type": "popup",
            "style": "modern glass popup",
            "content": {
              "message": "Thank you! Our recruitment team will contact you shortly.",
              "contact_details": {
                "phone": ["+91 7982514551", "+91 8743863895"],
                "email": "mywaytechnicals@gmail.com"
              },
              "extra": "You can also connect instantly via WhatsApp."
            }
          }
        }
      ]
    },

    {
      "name": "Contact",
      "sections": [
        {
          "type": "contact_info",
          "details": {
            "phone": ["+91 7982514551", "+91 8743863895"],
            "email": "mywaytechnicals@gmail.com",
            "address": "Delhi, India"
          }
        },
        {
          "type": "map",
          "style": "embedded Google Map (Delhi)"
        }
      ]
    }

  ],

  "extra_design_notes": [
    "Use world map background for global hiring feel",
    "Add moving dots or connection lines (like network hiring)",
    "Keep premium corporate UI like LinkedIn & global consulting firms",
    "Use bold typography for headings",
    "Ensure strong CTA visibility throughout website"
  ]
}

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mtc26.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5f9dd1f8-cd5c-445b-83b5-50dc936aff14).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
