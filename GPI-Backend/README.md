# GPI-Backend

## Environment Setup

Create a `.env` file in the project root:

```
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=your_database_name
FLASK_DEBUG=False
```

## MongoDB Cloud Connection (MongoDB Atlas)

### 1. Create MongoDB Atlas Account
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Sign up for a free account
- Create a new organization and project

### 2. Create a Database Cluster
- Click "Create" in the Deployments section
- Choose "Free" tier (M0)
- Select your preferred cloud provider and region
- Click "Create Cluster"

### 3. Set Up Security
- Go to "Network Access" → Add IP Address
  - For development: Add `0.0.0.0/0` (allows all IPs)
  - For production: Add your server IP only
- Go to "Database Access" → Add Database User
  - Create username and password
  - Assign privileges (select "Built-in Role: Admin" for development)

### 4. Get Connection String
- Click "Connect" on your cluster
- Choose "Drivers"
- Copy the connection string
- Replace `<password>` with your database user password

**Example connection string:**
```
mongodb+srv://username:password@cluster-name.mongodb.net/database-name?retryWrites=true&w=majority
```

### 5. Update `.env` file
```
MONGODB_URI=mongodb+srv://username:password@cluster-name.mongodb.net/database-name?retryWrites=true&w=majority
DATABASE_NAME=your_database_name
FLASK_DEBUG=False
```

## How to Run the Server

### Prerequisites
Make sure you have [Python 3](https://www.python.org/) installed on your machine.

### Windows

1. Open PowerShell or Command Prompt.
2. Navigate to the backend directory:
   ```powershell
   cd path\to\GPI-Backend
   ```
3. Create a virtual environment (if you haven't already):
   ```powershell
   python -m venv venv
   ```
4. Activate the virtual environment:
   ```powershell
   .\venv\Scripts\activate
   ```
5. Install the required dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
6. Run the server:
   ```powershell
   python application.py
   ```

### macOS / Linux

1. Open your Terminal.
2. Navigate to the backend directory:
   ```bash
   cd path/to/GPI-Backend
   ```
3. Create a virtual environment (if you haven't already):
   ```bash
   python3 -m venv venv
   ```
4. Activate the virtual environment:
   ```bash
   source venv/bin/activate
   ```
5. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Run the server:
   ```bash
   python3 application.py
   ```

## Alternative Ways to Run the Server

**Using Flask:**
```bash
flask run
```

**Using Waitress (For Production):**
```bash
waitress-serve --host=0.0.0.0 --port=8080 application:application
```
