# Webflow Utility Kit

A TypeScript-powered toolkit designed to synchronize and manage CMS collections across multiple Webflow sites. This utility was built to automate data migration.

## 🛠 Prerequisites

- **Node.js** (v18+ recommended)

## 📥 Installation

1. Clone the repository:

   ```bash
   git clone git@github.com:johnkenneth99/webflow-utility-kit.git
   cd webflow-utility-kit
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Build the project:
   ```bash
   # Outputs to `./dist/`
   npm run tsc
   ```

## ⚙️ Configuration

Create a `.env` file in the root directory (refer to `.env.example`):

```env
ACCESS_TOKEN = "your_webflow_api_token"
```

## 📖 Usage

### Dedicated Scripts

You can run specialized sync scripts directly:

```bash
# Sync Investors
npm run sync:investors

# Sync Attachments
npm run sync:attachments

# Sync History Events
npm run sync:history-events
```
