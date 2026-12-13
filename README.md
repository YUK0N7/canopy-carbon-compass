# Canopy Carbon Compass

also add
Implement a deterministic local fallback recommendation function.

If the AI API fails, times out or is unavailable, use the calculated scenario values and predefined rules to generate three relevant recommendations.

Examples:

- Low tree canopy: suggest evaluating additional urban vegetation.

- High impervious coverage: suggest evaluating suitable permeable surfaces.

- High embodied carbon: suggest investigating lower-carbon material alternatives with verified EPDs.

The fallback must work without a network connection once the application has loaded.

Label fallback recommendations as rule-based, not AI-generated.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://canopy-carbon-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/edca76ad-fa4c-4b6c-a247-c5c6986af5cd).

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
