# GPI-Frontend

## Run the application on your local machine

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Windows
1. Open PowerShell or Command Prompt.
2. Navigate to the frontend directory: `cd path\to\GPI-Frontend`
3. Install dependencies: `npm install`
4. Start the development server: `npm start`

### macOS / Linux
1. Open your Terminal.
2. Navigate to the frontend directory: `cd path/to/GPI-Frontend`
3. Install dependencies: `npm install`
4. Start the development server: `npm start`

### Accessing the App
- The application will automatically open in your default browser at `http://localhost:3000`.
- To allow mobile devices to scan the QR code and submit attendance, make sure they are connected to the same Wi-Fi network as your machine. The frontend will automatically detect your network IP address and use it for the QR code!

npm install --save-dev cross-env