# Burning Inequality: Environmental Justice and the 2025 Los Angeles Wildfires

**Author:** Anthony Lo Ji Him  
**Course:** ENV S 116 – Sustainable Communities (UCSB)

Interactive web dashboard visualizing how the **January 2025 Los Angeles wildfires** intersect with
**environmental justice** using:

- **CalEnviroScreen 4.0** (pollution burden + vulnerability)
- **2025 LA wildfire locations** (Palisades, Eaton, etc.)
- A custom **combined risk score**: `CES score ÷ distance to nearest fire`

The app includes:
- Leaflet map of communities + fires
- Filters for CalEnviroScreen and vulnerability metrics
- Scatterplot (distance vs. poverty)
- Top 5 combined-risk communities
- CES score histogram + fire-impact pie chart
- A second tab with an embedded analytical essay

---

## Live usage

1. Clone the repo:

```bash
git clone https://github.com/<your-username>/envs116-la-wildfires-dashboard.git
cd envs116-la-wildfires-dashboard

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1JVVpwYph85zvmsOhOrc-0aZlLlaVvEI6

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
