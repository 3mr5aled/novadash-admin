# NovaDash — Glassmorphic Admin Dashboard & CRUD Directory

A premium, highly interactive administration portal and CRM dashboard built entirely with vanilla CSS and JavaScript. Featuring a futuristic glassmorphism layout, dynamic SVG performance charts, full User Directory CRUD (Create, Read, Update, Delete) capability, and a three-way theme manager.

## 🚀 Live Demo Features

- **Glassmorphic UI**: Semi-transparent card overlays incorporating `backdrop-filter: blur()`, glowing spotlight canvas backdrops, and extremely fine vector borders.
- **Three-Way Theme Manager**: Syncs with user preferences for System, Dark, or Light settings. Persists the active option via `localStorage` and adapts seamlessly to OS configurations.
- **Dynamic User Directory CRUD**: Complete database engine mapping user accounts. Users can search and filter directory cards, create new accounts, modify roles and statuses inside an edit modal, and delete records with reactive metrics updates.
- **SVG Data Visualization**: Lightweight, adaptive, and automated linear SVG area charts drawn dynamically using cubic bezier curve calculations based on active dataset range switches (7 Days vs 30 Days).
- **Responsive Fluid Layouts**: Responsive navigation drawer overlay and auto-wrapping cards for tablet and mobile viewport screens.

## 🛠️ Built With

- **HTML5**: Structured semantic code optimized for custom browser workspace dashboards.
- **CSS3 Variables & Theme Modules**: Clean HSL token architectures making theme flipping instant.
- **Vanilla JavaScript**: Lightweight state management, SVG coordinate mapping, and CRUD operational loops.
- **Lucide Icons**: SVG icon sets.
- **Google Fonts**: Inter & JetBrains Mono.

## 📂 Project Structure

```
novadash-admin/
├── index.html       # Single page console template and CRUD modals
├── css/
│   └── styles.css   # Glassmorphism tokens, dark/light theme grids
├── js/
│   └── main.js      # Tab switching, theme bindings, SVG charting, CRUD engine
└── README.md        # Technical developer guide
```

## 💻 Setup & Installation

1. Copy this project folder into your root web folder or server directory.
2. Load `index.html` in your web browser.
3. Test CRUD: click "Add User" to insert records, or click the edit icon on existing rows to change role privileges. Refresh the page to see details persist.
