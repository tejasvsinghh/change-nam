# Food Waste Management System – Backend Connected Version

This project connects your uploaded Food Waste Management System dashboard to a Node.js + Express backend. Data is stored on the server in `data/food-waste-data.json`, rather than only in one browser's localStorage.

## Requirements
- Install Node.js (LTS) from https://nodejs.org/
- VS Code (optional)

## Run it
1. Extract this ZIP.
2. Open the extracted `food-waste-monitor-backend` folder in VS Code.
3. Open Terminal in VS Code.
4. Run:

   ```bash
   npm install
   npm start
   ```

5. Open http://localhost:3000 in your browser.

Keep the terminal/server running while using the dashboard.

## API endpoints
- `GET /api/health` – check that the backend is running
- `GET /api/dashboard` – get the current limit and readings
- `POST /api/readings` – save a reading
- `PUT /api/limit` – update the warning threshold
- `DELETE /api/readings` – clear all readings

### Example POST body
```json
{
  "grams": 650,
  "student": "STUDENT001",
  "block": "Block B"
}
```

## Threshold behaviour
The backend stores the active limit with every new reading. If a reading is greater than the limit at the time it is saved, the dashboard displays a warning. For example, with a limit of 40 g, a reading of 45 g triggers a warning; 40 g does not, because the current rule is strictly greater than the limit.

## Important notes
- This starter backend uses a JSON data file so it runs locally without a separate database account.
- Data is shared by browsers/devices that connect to the same running server address. `localhost` works only on the computer running the server.
- For access from other devices or for a deployed website, host the backend on a server and use its public HTTPS address.
- This version does not yet include user accounts or admin permissions. Anyone who can access the dashboard can currently add readings, change the threshold, or clear data. Add authentication and role permissions before putting it on a public network.
- If you connect an Arduino/ESP32 later, it can send readings to `POST /api/readings` over Wi-Fi. Protect that endpoint with an API key before exposing it publicly.
